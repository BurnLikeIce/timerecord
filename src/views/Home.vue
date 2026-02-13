<template>
  <div class="home-page">
    <n-grid :cols="24" :x-gap="16" :y-gap="16">
      <!-- 计时器 -->
      <n-gi :span="24">
        <Timer />
      </n-gi>
      
      <!-- 今日计划 -->
      <n-gi :span="24" :md="8">
        <n-card title="今日计划" :bordered="false">
          <PlanManager :plans="store.todayPlans" />
        </n-card>
      </n-gi>
      
      <!-- 时间轴 -->
      <n-gi :span="24" :md="16">
        <n-card title="今日时间轴" :bordered="false">
          <template #header-extra>
            <n-button text @click="showRecordModal = true">
              <template #icon><n-icon><AddOutline /></n-icon></template>
            </n-button>
          </template>
          <Schedule :records="store.todayRecords" :plans="store.todayPlans" @edit="handleEditRecord" />
        </n-card>
      </n-gi>
      
      <!-- Todo 列表 -->
      <n-gi :span="24" :md="12">
        <TodoList />
      </n-gi>
      
      <!-- 感悟记录 -->
      <n-gi :span="24" :md="12">
        <Reflection />
      </n-gi>
    </n-grid>
    
    <!-- 添加记录弹窗 -->
    <n-modal v-model:show="showRecordModal" preset="dialog" title="添加时间记录">
      <n-form ref="recordFormRef" :model="recordForm" label-placement="left" label-width="80">
        <n-form-item label="活动名称" path="activity">
          <n-input v-model:value="recordForm.activity" placeholder="做了什么？" />
        </n-form-item>
        <n-form-item label="分类" path="category">
          <n-select v-model:value="recordForm.category" :options="categoryOptions" />
        </n-form-item>
        <n-form-item label="开始时间" path="startTime">
          <n-date-picker v-model:value="recordForm.startTime" type="datetime" />
        </n-form-item>
        <n-form-item label="结束时间" path="endTime">
          <n-date-picker v-model:value="recordForm.endTime" type="datetime" />
        </n-form-item>
        <n-form-item label="备注" path="note">
          <n-input v-model:value="recordForm.note" type="textarea" placeholder="备注（可选）" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-button @click="showRecordModal = false">取消</n-button>
        <n-button type="primary" @click="handleAddRecord">添加</n-button>
      </template>
    </n-modal>
    
    <!-- 编辑记录弹窗 -->
    <n-modal v-model:show="showEditModal" preset="dialog" title="编辑时间记录">
      <n-form ref="editFormRef" :model="editForm" label-placement="left" label-width="80">
        <n-form-item label="活动名称" path="activity">
          <n-input v-model:value="editForm.activity" placeholder="做了什么？" />
        </n-form-item>
        <n-form-item label="分类" path="category">
          <n-select v-model:value="editForm.category" :options="categoryOptions" />
        </n-form-item>
        <n-form-item label="开始时间" path="startTime">
          <n-date-picker v-model:value="editForm.startTime" type="datetime" />
        </n-form-item>
        <n-form-item label="结束时间" path="endTime">
          <n-date-picker v-model:value="editForm.endTime" type="datetime" />
        </n-form-item>
        <n-form-item label="备注" path="note">
          <n-input v-model:value="editForm.note" type="textarea" placeholder="备注（可选）" />
        </n-form-item>
      </n-form>
      <template #action>
        <n-button type="error" @click="handleDeleteRecord">删除</n-button>
        <n-button @click="showEditModal = false">取消</n-button>
        <n-button type="primary" @click="handleUpdateRecord">保存</n-button>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { AddOutline } from '@vicons/ionicons5'
import { useMessage } from 'naive-ui'
import Timer from '@/components/Timer.vue'
import TodoList from '@/components/TodoList.vue'
import Schedule from '@/components/Schedule.vue'
import Reflection from '@/components/Reflection.vue'
import PlanManager from '@/components/PlanManager.vue'
import { useStore } from '@/stores'
import { CATEGORIES, type CategoryType, type TimeRecord } from '@/types'
import { recordsDB, generateId } from '@/db'

const store = useStore()
const message = useMessage()

// 添加记录弹窗
const showRecordModal = ref(false)
const recordFormRef = ref()
const recordForm = ref({
  activity: '',
  category: 'work' as CategoryType,
  startTime: Date.now(),
  endTime: Date.now(),
  note: ''
})

// 编辑记录弹窗
const showEditModal = ref(false)
const editFormRef = ref()
const editingRecord = ref<TimeRecord | null>(null)
const editForm = ref({
  activity: '',
  category: 'work' as CategoryType,
  startTime: Date.now(),
  endTime: Date.now(),
  note: ''
})

const categoryOptions = computed(() => 
  CATEGORIES.map(c => ({ label: `${c.icon} ${c.name}`, value: c.type }))
)

// 添加记录
async function handleAddRecord() {
  if (!recordForm.value.activity.trim()) {
    message.warning('请输入活动名称')
    return
  }
  
  const record: TimeRecord = {
    id: generateId(),
    startTime: recordForm.value.startTime,
    endTime: recordForm.value.endTime,
    activity: recordForm.value.activity,
    category: recordForm.value.category,
    note: recordForm.value.note,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
  
  await recordsDB.add(record)
  store.records.push(record)
  
  showRecordModal.value = false
  recordForm.value = {
    activity: '',
    category: 'work',
    startTime: Date.now(),
    endTime: Date.now(),
    note: ''
  }
  message.success('添加成功')
}

// 编辑记录
function handleEditRecord(record: TimeRecord) {
  editingRecord.value = record
  editForm.value = {
    activity: record.activity,
    category: record.category,
    startTime: record.startTime,
    endTime: record.endTime || Date.now(),
    note: record.note
  }
  showEditModal.value = true
}

// 更新记录
async function handleUpdateRecord() {
  if (!editingRecord.value) return
  
  editingRecord.value.activity = editForm.value.activity
  editingRecord.value.category = editForm.value.category
  editingRecord.value.startTime = editForm.value.startTime
  editingRecord.value.endTime = editForm.value.endTime
  editingRecord.value.note = editForm.value.note
  editingRecord.value.updatedAt = Date.now()
  
  await store.updateRecord(editingRecord.value)
  showEditModal.value = false
  message.success('更新成功')
}

// 删除记录
async function handleDeleteRecord() {
  if (!editingRecord.value) return
  
  await store.deleteRecord(editingRecord.value.id)
  showEditModal.value = false
  message.success('删除成功')
}
</script>

<style scoped>
.home-page {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
