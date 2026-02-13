<template>
  <div class="schedule">
    <n-empty v-if="records.length === 0 && plans.length === 0" description="暂无时间记录和计划" />
    
    <div class="timeline">
      <template v-for="item in timelineItems" :key="item.id">
        <!-- 时间标记 -->
        <div v-if="item.isHourMark" class="hour-mark">
          <div class="hour-line"></div>
          <span class="hour-text">{{ item.hour }}</span>
        </div>
        
        <!-- 计划项 (虚线样式) -->
        <div 
          v-else-if="item.isPlan"
          class="timeline-item plan-item"
          :style="{ borderLeftColor: getCategoryColor(item.category) }"
        >
          <div class="item-time">
            {{ item.startTimeStr }}
            <template v-if="item.endTimeStr"> - {{ item.endTimeStr }}</template>
          </div>
          <div class="item-content">
            <div class="item-activity">{{ item.activity || '未命名活动' }}</div>
            <div v-if="item.note" class="item-note">{{ item.note }}</div>
          </div>
          <n-tag size="small" :color="{ color: getCategoryColor(item.category), textColor: '#fff' }">
            {{ getCategoryIcon(item.category) }} {{ getCategoryName(item.category) }}
          </n-tag>
        </div>
        
        <!-- 记录项 (实线样式) -->
        <div 
          v-else 
          class="timeline-item record-item"
          :style="{ borderLeftColor: getCategoryColor(item.category) }"
          @click="$emit('edit', item)"
        >
          <div class="item-time">
            {{ formatTime(item.startTime) }}
            <template v-if="item.endTime"> - {{ formatTime(item.endTime) }}</template>
          </div>
          <div class="item-content">
            <div class="item-activity">{{ item.activity || '未命名活动' }}</div>
            <div v-if="item.note" class="item-note">{{ item.note }}</div>
          </div>
          <n-tag size="small" :color="{ color: getCategoryColor(item.category), textColor: '#fff' }">
            {{ getCategoryIcon(item.category) }} {{ getCategoryName(item.category) }}
          </n-tag>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { format } from 'date-fns'
import type { TimeRecord, Plan, CategoryType } from '@/types'
import { CATEGORIES } from '@/types'

const props = defineProps<{
  records: TimeRecord[]
  plans: Plan[]
}>()

defineEmits<{
  edit: [record: TimeRecord]
}>()

interface TimelineItem {
  id: string
  startTime: number
  endTime: number | null
  startTimeStr?: string
  endTimeStr?: string
  activity: string
  category: CategoryType
  note: string
  isHourMark?: boolean
  isPlan?: boolean
  hour?: string
}

function getCategoryColor(category: CategoryType) {
  return CATEGORIES.find(c => c.type === category)?.color || '#999'
}

function getCategoryName(category: CategoryType) {
  return CATEGORIES.find(c => c.type === category)?.name || '其他'
}

function getCategoryIcon(category: CategoryType) {
  return CATEGORIES.find(c => c.type === category)?.icon || '📌'
}

function formatTime(timestamp: number | null) {
  if (!timestamp) return '--:--'
  return format(new Date(timestamp), 'HH:mm')
}

function timeStringToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + minutes
}

const timelineItems = computed(() => {
  const items: TimelineItem[] = []
  const hourMarks = new Set<string>()
  
  // 添加计划项
  props.plans.forEach(p => {
    const hour = p.startTime.split(':')[0] + ':00'
    hourMarks.add(hour)
    
    // 将计划时间转换为今天的 timestamp 以便排序
    const today = new Date()
    const [startHour, startMin] = p.startTime.split(':').map(Number)
    const [endHour, endMin] = p.endTime.split(':').map(Number)
    const startTimestamp = new Date(today.getFullYear(), today.getMonth(), today.getDate(), startHour, startMin).getTime()
    const endTimestamp = new Date(today.getFullYear(), today.getMonth(), today.getDate(), endHour, endMin).getTime()
    
    items.push({
      id: `plan-${p.id}`,
      startTime: startTimestamp,
      endTime: endTimestamp,
      startTimeStr: p.startTime,
      endTimeStr: p.endTime,
      activity: p.activity,
      category: p.category,
      note: p.note,
      isPlan: true
    })
  })
  
  // 添加记录项
  props.records.forEach(r => {
    const hour = format(new Date(r.startTime), 'HH:00')
    hourMarks.add(hour)
    items.push({
      ...r,
      isPlan: false
    })
  })
  
  // 添加小时标记
  hourMarks.forEach(hour => {
    items.push({
      id: `hour-${hour}`,
      startTime: 0,
      endTime: null,
      activity: '',
      category: 'other',
      note: '',
      isHourMark: true,
      hour
    })
  })
  
  // 按时间排序
  return items.sort((a, b) => {
    if (a.isHourMark && b.isHourMark) {
      return (a.hour || '').localeCompare(b.hour || '')
    }
    if (a.isHourMark) {
      const aHour = parseInt(a.hour || '0')
      const bHour = new Date(b.startTime).getHours()
      return aHour - bHour
    }
    if (b.isHourMark) {
      const aHour = new Date(a.startTime).getHours()
      const bHour = parseInt(b.hour || '0')
      return aHour - bHour
    }
    return a.startTime - b.startTime
  })
})
</script>

<style scoped>
.timeline {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hour-mark {
  position: relative;
  padding: 8px 0;
}

.hour-line {
  border-top: 1px dashed #e0e0e6;
}

.hour-text {
  position: absolute;
  left: 0;
  top: 0;
  font-size: 12px;
  color: #999;
  background: #f5f7f9;
  padding-right: 8px;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  border-left: 4px solid;
  cursor: pointer;
  transition: all 0.2s;
}

.timeline-item:hover {
  background: #f5f5f5;
  transform: translateX(4px);
}

/* 计划项样式 - 虚线边框 + 半透明背景 */
.plan-item {
  border-left-style: dashed;
  background: rgba(255, 255, 255, 0.6);
  opacity: 0.85;
}

.plan-item .item-time {
  color: #999;
}

.plan-item .item-activity {
  color: #666;
}

/* 记录项样式 - 实线边框 */
.record-item {
  border-left-style: solid;
}

.item-time {
  font-size: 13px;
  color: #666;
  min-width: 80px;
  font-family: monospace;
}

.item-content {
  flex: 1;
}

.item-activity {
  font-weight: 500;
  margin-bottom: 4px;
}

.item-note {
  font-size: 13px;
  color: #999;
}
</style>
