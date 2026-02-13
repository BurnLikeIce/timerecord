<template>
  <n-card :bordered="false" class="timer-card">
    <div class="timer-content">
      <!-- 计时器显示 -->
      <div class="timer-display">
        <div class="time">{{ displayTime }}</div>
        <div v-if="store.activeRecord" class="status">
          <n-tag :color="{ color: currentCategory.color, textColor: '#fff' }">
            {{ currentCategory.icon }} {{ currentCategory.name }}
          </n-tag>
        </div>
        <div v-else class="status">
          <n-text depth="3">点击下方分类开始计时</n-text>
        </div>
      </div>
      
      <!-- 正在计时时显示停止按钮 -->
      <div v-if="store.activeRecord" class="stop-section">
        <n-button 
          type="error" 
          size="large" 
          round
          @click="openStopModal"
        >
          ⏹ 停止计时
        </n-button>
      </div>
      
      <!-- 分类按钮 -->
      <div v-else class="category-buttons">
        <n-button
          v-for="cat in CATEGORIES"
          :key="cat.type"
          type="default"
          size="large"
          round
          @click="handleStart(cat.type)"
        >
          {{ cat.icon }} {{ cat.name }}
        </n-button>
      </div>
      
      <!-- 停止计时并填写 -->
      <n-modal v-model:show="showStopModal">
        <n-card style="width: 400px;" title="结束计时" :bordered="false" size="huge">
          <n-form ref="formRef" :model="form" label-placement="left" label-width="80">
            <n-form-item label="活动名称" path="activity">
              <n-input v-model:value="form.activity" placeholder="这段时间做了什么？" />
            </n-form-item>
            <n-form-item label="分类" path="category">
              <n-select v-model:value="form.category" :options="categoryOptions" />
            </n-form-item>
            <n-form-item label="备注" path="note">
              <n-input v-model:value="form.note" type="textarea" placeholder="备注（可选）" />
            </n-form-item>
          </n-form>
          <template #footer>
            <n-space justify="end">
              <n-button @click="showStopModal = false">取消</n-button>
              <n-button type="primary" @click="handleStop">保存</n-button>
            </n-space>
          </template>
        </n-card>
      </n-modal>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useMessage } from 'naive-ui'
import { useStore } from '@/stores'
import { CATEGORIES, type CategoryType } from '@/types'

const store = useStore()
const message = useMessage()

const displayTime = ref('00:00:00')
const showStopModal = ref(false)
const formRef = ref()

const form = ref({
  activity: '',
  category: 'work' as CategoryType,
  note: ''
})

const currentCategory = computed(() => {
  if (!store.activeRecord) return CATEGORIES[0]
  return CATEGORIES.find(c => c.type === store.activeRecord?.category) || CATEGORIES[0]
})

const categoryOptions = computed(() => 
  CATEGORIES.map(c => ({ label: `${c.icon} ${c.name}`, value: c.type }))
)

let timer: number | null = null

function updateDisplay() {
  if (!store.activeRecord) {
    displayTime.value = '00:00:00'
    return
  }
  
  const elapsed = Date.now() - store.activeRecord.startTime
  const hours = Math.floor(elapsed / 3600000)
  const minutes = Math.floor((elapsed % 3600000) / 60000)
  const seconds = Math.floor((elapsed % 60000) / 1000)
  
  displayTime.value = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

function openStopModal() {
  if (store.activeRecord) {
    form.value.category = store.activeRecord.category
  }
  showStopModal.value = true
}

function handleStart(category: CategoryType) {
  store.startTimer(category)
  message.success('开始计时')
}

async function handleStop() {
  if (!form.value.activity.trim()) {
    message.warning('请输入活动名称')
    return
  }
  
  try {
    console.log('开始保存...', form.value)
    await store.stopTimer(form.value.activity, form.value.category, form.value.note)
    console.log('保存成功')
    showStopModal.value = false
    form.value = {
      activity: '',
      category: 'work',
      note: ''
    }
    message.success('记录已保存')
  } catch (error) {
    console.error('保存失败:', error)
    message.error('保存失败：' + (error as Error).message)
  }
}

onMounted(() => {
  updateDisplay()
  timer = window.setInterval(updateDisplay, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.timer-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
}

.timer-content {
  text-align: center;
  padding: 20px 0;
}

.timer-display {
  margin-bottom: 24px;
}

.time {
  font-size: 64px;
  font-weight: 700;
  color: #fff;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.status {
  margin-top: 8px;
}

.category-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}

.stop-section {
  display: flex;
  justify-content: center;
}

.stop-section .n-button {
  font-size: 18px;
  padding: 12px 40px;
}

@media (max-width: 768px) {
  .time {
    font-size: 48px;
  }
  
  .category-buttons {
    gap: 8px;
  }
}
</style>
