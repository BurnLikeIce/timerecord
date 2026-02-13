<template>
  <n-card title="今日待办" :bordered="false">
    <template #header-extra>
      <n-button text @click="showAddModal = true">
        <template #icon><n-icon><AddOutline /></n-icon></template>
      </n-button>
    </template>
    
    <div class="todo-list">
      <n-empty v-if="store.todayTodos.length === 0" description="暂无待办事项" />
      
      <div v-for="todo in sortedTodos" :key="todo.id" class="todo-item">
        <n-checkbox 
          :checked="todo.done" 
          @update:checked="handleToggle(todo.id)"
        />
        <span :class="{ 'todo-done': todo.done }">{{ todo.content }}</span>
        <n-tag 
          v-if="todo.priority === 'high'" 
          type="error" 
          size="small"
        >高</n-tag>
        <n-tag 
          v-else-if="todo.priority === 'medium'" 
          type="warning" 
          size="small"
        >中</n-tag>
        <n-button text size="small" @click="handleDelete(todo.id)">
          <template #icon><n-icon><CloseOutline /></n-icon></template>
        </n-button>
      </div>
    </div>
    
    <!-- 添加弹窗 -->
    <n-modal v-model:show="showAddModal" preset="dialog" title="添加待办">
      <n-form ref="formRef" :model="form" label-placement="left" label-width="80">
        <n-form-item label="内容" path="content">
          <n-input v-model:value="form.content" placeholder="要做什么？" />
        </n-form-item>
        <n-form-item label="优先级" path="priority">
          <n-radio-group v-model:value="form.priority">
            <n-radio-button value="high">高</n-radio-button>
            <n-radio-button value="medium">中</n-radio-button>
            <n-radio-button value="low">低</n-radio-button>
          </n-radio-group>
        </n-form-item>
      </n-form>
      <template #action>
        <n-button @click="showAddModal = false">取消</n-button>
        <n-button type="primary" @click="handleAdd">添加</n-button>
      </template>
    </n-modal>
  </n-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { AddOutline, CloseOutline } from '@vicons/ionicons5'
import { useMessage } from 'naive-ui'
import { useStore } from '@/stores'

const store = useStore()
const message = useMessage()

const showAddModal = ref(false)
const formRef = ref()
const form = ref({
  content: '',
  priority: 'medium' as 'high' | 'medium' | 'low'
})

const sortedTodos = computed(() => {
  return [...store.todayTodos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })
})

async function handleToggle(id: string) {
  await store.toggleTodo(id)
}

async function handleDelete(id: string) {
  await store.deleteTodo(id)
  message.success('已删除')
}

async function handleAdd() {
  if (!form.value.content.trim()) {
    message.warning('请输入待办内容')
    return
  }
  
  await store.addTodo(form.value.content, form.value.priority)
  showAddModal.value = false
  form.value = { content: '', priority: 'medium' }
  message.success('添加成功')
}
</script>

<style scoped>
.todo-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f9f9f9;
  border-radius: 8px;
}

.todo-item span {
  flex: 1;
}

.todo-done {
  text-decoration: line-through;
  color: #999;
}
</style>
