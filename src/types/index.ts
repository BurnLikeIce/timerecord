// 时间记录
export interface TimeRecord {
  id: string
  startTime: number // timestamp
  endTime: number | null // null 表示正在计时
  activity: string
  category: CategoryType
  note: string
  createdAt: number
  updatedAt: number
}

// Todo
export interface Todo {
  id: string
  content: string
  done: boolean
  priority: 'high' | 'medium' | 'low'
  dueDate: string // YYYY-MM-DD
  createdAt: number
  completedAt: number | null
}

// 计划日程
export interface Plan {
  id: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  activity: string
  category: CategoryType
  note: string
  createdAt: number
}

// 感悟/思考
export interface Reflection {
  id: string
  date: string // YYYY-MM-DD
  content: string
  mood: 'great' | 'good' | 'normal' | 'bad' | 'terrible'
  createdAt: number
  updatedAt: number
}

// 活动分类
export type CategoryType = 'work' | 'study' | 'exercise' | 'life' | 'entertainment' | 'rest' | 'other'

export interface Category {
  type: CategoryType
  name: string
  color: string
  icon: string
}

export const CATEGORIES: Category[] = [
  { type: 'work', name: '工作', color: '#2080f0', icon: '💼' },
  { type: 'study', name: '学习', color: '#18a058', icon: '📚' },
  { type: 'exercise', name: '运动', color: '#f0a020', icon: '🏃' },
  { type: 'life', name: '生活', color: '#f2c97d', icon: '🏠' },
  { type: 'entertainment', name: '娱乐', color: '#8a2be2', icon: '🎮' },
  { type: 'rest', name: '休息', color: '#909399', icon: '😴' },
  { type: 'other', name: '其他', color: '#e880b3', icon: '📌' },
]

// 设置
export interface Settings {
  aiProvider: 'claude' | 'openai'
  apiKey: string
  syncProvider: 'none' | 'dropbox' | 'onedrive'
}
