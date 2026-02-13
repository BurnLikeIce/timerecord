<template>
  <div class="plan-manager">
    <div class="plan-header">
      <n-button type="primary" size="small" @click="showAddModal = true">
        <template #icon><n-icon><AddOutline /></n-icon></template>
        添加计划
      </n-button>
    </div>
    
    <div class="plan-list">
      <n-empty v-if="plans.length === 0" description="暂无计划，点击添加" />
      
      <div 
        v-for="plan in sortedPlans" 
        :key="plan.id" 
        class="plan-item"
        :style="{ borderLeftColor: getCategoryColor(plan.category) }"
      >
        <div class="plan-time">
          {{ plan.startTime }} - {{ plan.endTime }}
        </div>
        <div class="plan-content">
          <div class="plan-activity">{{ plan.activity }}</div>
          <div v-if="plan.note" class="plan-note">{{ plan.note }}</div>
        </div>
        <div class="plan-actions">
          <n-tag size="small" :color="{ color: getCategoryColor(plan.category), textColor: '#fff' }">
            {{ getCategoryIcon(plan.category) }}
          </n-tag>
          <n-button text size="small" @click="handleEdit(plan)">
            <template #icon><n-icon><CreateOutline /></n-icon></template>
          </n-button>
          <n-button text size="small" @click="handleDelete(plan.id)">
            <template #icon><n-icon><TrashOutline /></n-icon></template>
          </n-button>
        </div>
      </div>
    </div>
    
    <!-- 添加计划弹窗 -->
    <n-modal v-model:show="showAddModal" preset="dialog" title="添加计划">
      <n-form ref="formRef" :model="planForm" label-placement="left" label-width="80">
        <n-form-item label="活动名称" path="activity">
          <n-input v-model:value="planForm.activity" placeholder="计划做什么？" />
        </n-form-item>
        <n-form-item label="分类" path="category">
          <n-select v-model:value="planForm.category" :options="categoryOptions" />
        </n-form-item>
        <n-form-item label="开始时间" path="startTime">
          <n-time-picker v-model:value="planForm.startTimestamp" format="HH:mm" clearable />
        </n-form-item>
        <n-form-item label="结束时间" path="endTime">
          <n-time-picker v-model:value="planForm.endTimestamp" format="HH:mm" clearable />
        </n-form-item>
        <n-form-item label="备注" path="note">
          <n-input v-model:value="planForm.note" type="textarea" placeholder="备注（可选）" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-button @click="showAddModal = false">取消</n-button>
        <n-button type="primary" @click="handleAdd">添加</n-button>
      </template>
    </n-modal>
    
    <!-- 编辑计划弹窗 -->
    <n-modal v-model:show="showEditModal" preset="dialog" title="编辑计划">
      <n-form ref="editFormRef" :model="editForm" label-placement="left" label-width="80">
        <n-form-item label="活动名称" path="activity">
          <n-input v-model:value="editForm.activity" placeholder="计划做什么？" />
        </n-form-item>
        <n-form-item label="分类" path="category">
          <n-select v-model:value="editForm.category" :options="categoryOptions" />
        </n-form-item>
        <n-form-item label="开始时间" path="startTime">
          <n-time-picker v-model:value="editForm.startTimestamp" format="HH:mm" clearable />
        </n-form-item>
        <n-form-item label="结束时间" path="endTime">
          <n-time-picker v-model:value="editForm.endTimestamp" format="HH:mm" clearable />
        </n-form-item>
        <n-form-item label="备注" path="note">
          <n-input v-model:value="editForm.note" type="textarea" placeholder="备注（可选）" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-button @click="showEditModal = false">取消</n-button>
        <n-button type="primary" @click="handleUpdate">保存</n-button>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { AddOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'
import { useMessage } from 'naive-ui'
import { useStore } from '@/stores'
import { CATEGORIES, type CategoryType, type Plan } from '@/types'

const props = defineProps<{
  plans: Plan[]
}>()

const store = useStore()
const message = useMessage()

const showAddModal = ref(false)
const showEditModal = ref(false)
const editingPlan = ref<Plan | null>(null)

const planForm = ref({
  activity: '',
  category: 'work' as CategoryType,
  startTimestamp: null as number | null,
  endTimestamp: null as number | null,
  note: ''
})

const editForm = ref({
  activity: '',
  category: 'work' as CategoryType,
  startTimestamp: null as number | null,
  endTimestamp: null as number | null,
  note: ''
})

const categoryOptions = computed(() => 
  CATEGORIES.map(c => ({ label: `${c.icon} ${c.name}`, value: c.type }))
)

const sortedPlans = computed(() => {
  return [...props.plans].sort((a, b) => a.startTime.localeCompare(b.startTime))
})

function getCategoryColor(category: CategoryType) {
  return CATEGORIES.find(c => c.type === category)?.color || '#999'
}

function getCategoryIcon(category: CategoryType) {
  return CATEGORIES.find(c => c.type === category)?.icon || '📌'
}

function formatTimeString(timestamp: number | null): string {
  if (!timestamp) return '00:00'
  const date = new Date(timestamp)
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

async function handleAdd() {
  if (!planForm.value.activity.trim()) {
    message.warning('请输入活动名称')
    return
  }
  if (!planForm.value.startTimestamp || !planForm.value.endTimestamp) {
    message.warning('请选择时间')
    return
  }
  
  await store.addPlan(
    formatTimeString(planForm.value.startTimestamp),
    formatTimeString(planForm.value.endTimestamp),
    planForm.value.activity,
    planForm.value.category,
    planForm.value.note
  )
  
  showAddModal.value = false
  resetForm()
  message.success('添加成功')
}

function handleEdit(plan: Plan) {
  editingPlan.value = plan
  
  // 将 HH:mm 转换为 timestamp
  const today = new Date()
  const [startHour, startMin] = plan.startTime.split(':').map(Number)
  const [endHour, endMin] = plan.endTime.split(':').map(Number)
  
  editForm.value = {
    activity: plan.activity,
    category: plan.category,
    startTimestamp: new Date(today.getFullYear(), today.getMonth(), today.getDate(), startHour, startMin).getTime(),
    endTimestamp: new Date(today.getFullYear(), today.getMonth(), today.getDate(), endHour, endMin).getTime(),
    note: plan.note
  }
  showEditModal.value = true
}

async function handleUpdate() {
  if (!editingPlan.value) return
  if (!editForm.value.activity.trim()) {
    message.warning('请输入活动名称')
    return
  }
  if (!editForm.value.startTimestamp || !editForm.value.endTimestamp) {
    message.warning('请选择时间')
    return
  }
  
  await store.updatePlan(
    editingPlan.value.id,
    formatTimeString(editForm.value.startTimestamp),
    formatTimeString(editForm.value.endTimestamp),
    editForm.value.activity,
    editForm.value.category,
    editForm.value.note
  )
  
  showEditModal.value = false
  message.success('更新成功')
}

async function handleDelete(id: string) {
  await store.deletePlan(id)
  message.success('删除成功')
}

function resetForm() {
  planForm.value = {
    activity: '',
    category: 'work',
    startTimestamp: null,
    endTimestamp: null,
    note: ''
  }
}
</script>

<style scoped>
.plan-manager {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.plan-header {
  display: flex;
  justify-content: flex-end;
}

.plan-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 400px;
  overflow-y: auto;
}

.plan-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  border-left: 4px solid;
  transition: all 0.2s;
}

.plan-item:hover {
  background: #f5f5f5;
}

.plan-time {
  font-size: 13px;
  color: #666;
  min-width: 90px;
  font-family: monospace;
}

.plan-content {
  flex: 1;
  min-width: 0;
}

.plan-activity {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-note {
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
