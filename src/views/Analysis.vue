<template>
  <div class="analysis-page">
    <n-card title="AI 时间分析" :bordered="false">
      <n-space vertical size="large">
        <!-- 时间范围选择 -->
        <n-space>
          <n-button
            v-for="range in timeRanges"
            :key="range.value"
            :type="selectedRange === range.value ? 'primary' : 'default'"
            @click="selectedRange = range.value"
          >
            {{ range.label }}
          </n-button>
        </n-space>
        
        <!-- 分析类型 -->
        <n-space>
          <n-button
            v-for="type in analysisTypes"
            :key="type.value"
            :type="selectedType === type.value ? 'primary' : 'default'"
            @click="selectedType = type.value"
          >
            {{ type.label }}
          </n-button>
        </n-space>
        
        <!-- 开始分析 -->
        <n-button 
          type="primary" 
          size="large" 
          block
          :loading="analyzing"
          :disabled="!canAnalyze"
          @click="handleAnalyze"
        >
          开始分析
        </n-button>
        
        <!-- 分析结果 -->
        <div v-if="analysisResult" class="analysis-result">
          <n-divider />
          <n-h3>分析结果</n-h3>
          <n-card embedded>
            <n-text>{{ analysisResult }}</n-text>
          </n-card>
        </div>
      </n-space>
    </n-card>
    
    <!-- 统计概览 -->
    <n-grid :cols="3" :x-gap="16" :y-gap="16" style="margin-top: 16px;">
      <n-gi>
        <n-card :bordered="false">
          <n-statistic label="总记录时长">
            <template #default>
              {{ totalHours }}小时
            </template>
          </n-statistic>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card :bordered="false">
          <n-statistic label="记录条数">
            {{ recordCount }}
          </n-statistic>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card :bordered="false">
          <n-statistic label="待办完成率">
            {{ todoCompletionRate }}%
          </n-statistic>
        </n-card>
      </n-gi>
    </n-grid>
    
    <!-- 分类统计 -->
    <n-card title="时间分布" :bordered="false" style="margin-top: 16px;">
      <div class="category-stats">
        <div v-for="stat in categoryStats" :key="stat.type" class="category-stat">
          <div class="category-header">
            <span>{{ stat.icon }} {{ stat.name }}</span>
            <span>{{ stat.hours }}小时 ({{ stat.percentage }}%)</span>
          </div>
          <n-progress 
            :percentage="stat.percentage" 
            :color="stat.color"
            :show-indicator="false"
          />
        </div>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useMessage } from 'naive-ui'
import { CATEGORIES, type CategoryType } from '@/types'
import { recordsDB, todosDB } from '@/db'
import { subWeeks, subMonths, subYears, startOfDay, endOfDay } from 'date-fns'

const message = useMessage()

const timeRanges = [
  { label: '今天', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '今年', value: 'year' },
  { label: '全部', value: 'all' }
]

const analysisTypes = [
  { label: '时间管理', value: 'time' },
  { label: '待办完成', value: 'todo' },
  { label: '感悟分析', value: 'reflection' },
  { label: '综合分析', value: 'comprehensive' }
]

const selectedRange = ref('week')
const selectedType = ref('comprehensive')
const analyzing = ref(false)
const analysisResult = ref('')

const canAnalyze = computed(() => {
  // 检查是否设置了 API Key
  const settings = localStorage.getItem('timerecord-settings')
  if (!settings) return false
  const parsed = JSON.parse(settings)
  return !!parsed.apiKey
})

// 统计数据
const totalHours = ref(0)
const recordCount = ref(0)
const todoCompletionRate = ref(0)
const categoryStats = ref<Array<{
  type: CategoryType
  name: string
  icon: string
  color: string
  hours: number
  percentage: number
}>>([])

async function loadStats() {
  const now = new Date()
  let start: Date, end: Date
  
  switch (selectedRange.value) {
    case 'today':
      start = startOfDay(now)
      end = endOfDay(now)
      break
    case 'week':
      start = startOfDay(subWeeks(now, 1))
      end = endOfDay(now)
      break
    case 'month':
      start = startOfDay(subMonths(now, 1))
      end = endOfDay(now)
      break
    case 'year':
      start = startOfDay(subYears(now, 1))
      end = endOfDay(now)
      break
    default:
      start = new Date(0)
      end = now
  }
  
  const records = await recordsDB.getByDateRange(start.getTime(), end.getTime())
  const allTodos = await todosDB.getAll()
  
  // 计算总时长
  let totalMs = 0
  const categoryTime: Record<string, number> = {}
  
  records.forEach(r => {
    if (r.endTime) {
      const duration = r.endTime - r.startTime
      totalMs += duration
      categoryTime[r.category] = (categoryTime[r.category] || 0) + duration
    }
  })
  
  totalHours.value = Math.round(totalMs / 3600000 * 10) / 10
  recordCount.value = records.length
  
  // 分类统计
  const stats = CATEGORIES.map(cat => ({
    type: cat.type,
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
    hours: Math.round((categoryTime[cat.type] || 0) / 3600000 * 10) / 10,
    percentage: totalMs > 0 ? Math.round((categoryTime[cat.type] || 0) / totalMs * 100) : 0
  }))
  
  categoryStats.value = stats.filter(s => s.hours > 0)
  
  // Todo 完成率
  const completedTodos = allTodos.filter(t => t.done).length
  const totalTodos = allTodos.length
  todoCompletionRate.value = totalTodos > 0 ? Math.round(completedTodos / totalTodos * 100) : 0
}

async function handleAnalyze() {
  if (!canAnalyze.value) {
    message.warning('请先在设置中配置 API Key')
    return
  }
  
  analyzing.value = true
  
  try {
    const settings = JSON.parse(localStorage.getItem('timerecord-settings') || '{}')
    
    // 收集数据
    const now = new Date()
    let start: Date
    
    switch (selectedRange.value) {
      case 'today': start = startOfDay(now); break
      case 'week': start = subWeeks(now, 1); break
      case 'month': start = subMonths(now, 1); break
      case 'year': start = subYears(now, 1); break
      default: start = new Date(0)
    }
    
    const records = await recordsDB.getByDateRange(start.getTime(), now.getTime())
    const todos = await todosDB.getAll()
    
    // 构建 prompt
    const prompt = buildPrompt(selectedType.value, records, todos)
    
    // 调用 AI API
    const result = await callAI(settings, prompt)
    analysisResult.value = result
  } catch (error: any) {
    message.error(error.message || '分析失败')
  } finally {
    analyzing.value = false
  }
}

function buildPrompt(type: string, records: any[], todos: any[]) {
  const typePrompts: Record<string, string> = {
    time: '分析用户的时间管理情况，包括时间分配是否合理、哪些方面可以改进',
    todo: '分析用户的待办完成情况，包括完成率、优先级分布、改进建议',
    reflection: '分析用户的感悟记录，找出情绪变化规律和可能的改进方向',
    comprehensive: '综合分析用户的时间管理、待办完成和感悟，给出全面的建议'
  }
  
  return `请${typePrompts[type]}。

用户数据：
- 时间记录：${JSON.stringify(records.slice(0, 20))}
- 待办事项：${JSON.stringify(todos.slice(0, 20))}

请用中文回答，简洁明了，给出具体的改进建议。`
}

async function callAI(settings: any, prompt: string) {
  const endpoint = settings.aiProvider === 'claude' 
    ? 'https://api.anthropic.com/v1/messages'
    : 'https://api.openai.com/v1/chat/completions'
  
  if (settings.aiProvider === 'claude') {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': settings.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }]
      })
    })
    
    const data = await response.json()
    return data.content[0].text
  } else {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }]
      })
    })
    
    const data = await response.json()
    return data.choices[0].message.content
  }
}

// 初始化
onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.analysis-page {
  max-width: 1000px;
  margin: 0 auto;
}

.analysis-result {
  margin-top: 16px;
}

.category-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.category-stat {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.category-header {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

@media (max-width: 768px) {
  :deep(.n-grid) {
    grid-template-columns: 1fr !important;
  }
}
</style>
