import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TimeRecord, Todo, Plan, Reflection, CategoryType } from '@/types'
import { recordsDB, todosDB, plansDB, reflectionsDB, generateId, initDB } from '@/db'
import { format } from 'date-fns'

export const useStore = defineStore('main', () => {
  // 状态
  const isInitialized = ref(false)
  const currentDate = ref(format(new Date(), 'yyyy-MM-dd'))
  
  // 时间记录
  const records = ref<TimeRecord[]>([])
  const activeRecord = ref<TimeRecord | null>(null)
  
  // Todos
  const todos = ref<Todo[]>([])
  
  // 计划
  const plans = ref<Plan[]>([])
  
  // 感悟
  const reflection = ref<Reflection | null>(null)
  
  // 计算属性
  const todayRecords = computed(() => {
    const today = currentDate.value
    return records.value.filter(r => {
      const recordDate = format(new Date(r.startTime), 'yyyy-MM-dd')
      return recordDate === today
    }).sort((a, b) => a.startTime - b.startTime)
  })
  
  const todayTodos = computed(() => {
    return todos.value.filter(t => t.dueDate === currentDate.value)
  })
  
  const todayPlans = computed(() => {
    return plans.value.filter(p => p.date === currentDate.value)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  })
  
  // 初始化
  async function initialize() {
    if (isInitialized.value) return
    
    await initDB()
    await loadTodayData()
    isInitialized.value = true
  }
  
  async function loadTodayData() {
    const date = currentDate.value
    
    // 加载今日记录
    const allRecords = await recordsDB.getAll()
    records.value = allRecords
    
    // 查找正在计时的记录
    const active = await recordsDB.getActive()
    activeRecord.value = active || null
    
    // 加载今日 Todos
    const todayTodosData = await todosDB.getByDate(date)
    todos.value = todayTodosData
    
    // 加载今日计划
    const todayPlansData = await plansDB.getByDate(date)
    plans.value = todayPlansData
    
    // 加载今日感悟
    const todayReflection = await reflectionsDB.getByDate(date)
    reflection.value = todayReflection || null
  }
  
  // 时间记录操作
  async function startTimer(category: CategoryType) {
    if (activeRecord.value) {
      await stopTimer('', category, '')
    }
    
    const record: TimeRecord = {
      id: generateId(),
      startTime: Date.now(),
      endTime: null,
      activity: '',
      category,
      note: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    
    await recordsDB.add(record)
    activeRecord.value = record
    records.value.push(record)
  }
  
  async function stopTimer(activity: string, category: CategoryType, note: string) {
    if (!activeRecord.value) return
    
    const record = {
      id: activeRecord.value.id,
      startTime: activeRecord.value.startTime,
      endTime: Date.now(),
      activity: activity,
      category: category,
      note: note,
      createdAt: activeRecord.value.createdAt,
      updatedAt: Date.now()
    }
    
    await recordsDB.update(record)
    
    // 更新 records 数组中的记录
    const index = records.value.findIndex(r => r.id === record.id)
    if (index !== -1) {
      records.value[index] = record
    }
    
    activeRecord.value = null
  }
  
  async function updateRecord(record: TimeRecord) {
    record.updatedAt = Date.now()
    await recordsDB.update(record)
    const index = records.value.findIndex(r => r.id === record.id)
    if (index !== -1) {
      records.value[index] = record
    }
  }
  
  async function deleteRecord(id: string) {
    await recordsDB.delete(id)
    records.value = records.value.filter(r => r.id !== id)
  }
  
  // Todo 操作
  async function addTodo(content: string, priority: 'high' | 'medium' | 'low' = 'medium') {
    const todo: Todo = {
      id: generateId(),
      content,
      done: false,
      priority,
      dueDate: currentDate.value,
      createdAt: Date.now(),
      completedAt: null
    }
    
    await todosDB.add(todo)
    todos.value.push(todo)
  }
  
  async function toggleTodo(id: string) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.done = !todo.done
      todo.completedAt = todo.done ? Date.now() : null
      await todosDB.update(todo)
    }
  }
  
  async function deleteTodo(id: string) {
    await todosDB.delete(id)
    todos.value = todos.value.filter(t => t.id !== id)
  }
  
  // 计划操作
  async function addPlan(startTime: string, endTime: string, activity: string, category: CategoryType, note: string = '') {
    const plan: Plan = {
      id: generateId(),
      date: currentDate.value,
      startTime,
      endTime,
      activity,
      category,
      note,
      createdAt: Date.now()
    }
    
    await plansDB.add(plan)
    plans.value.push(plan)
  }
  
  async function deletePlan(id: string) {
    await plansDB.delete(id)
    plans.value = plans.value.filter(p => p.id !== id)
  }

  async function updatePlan(id: string, startTime: string, endTime: string, activity: string, category: CategoryType, note: string = '') {
    const plan = plans.value.find(p => p.id === id)
    if (plan) {
      plan.startTime = startTime
      plan.endTime = endTime
      plan.activity = activity
      plan.category = category
      plan.note = note
      await plansDB.update(plan)
    }
  }
  
  // 感悟操作
  async function saveReflection(content: string, mood: 'great' | 'good' | 'normal' | 'bad' | 'terrible') {
    if (reflection.value) {
      reflection.value.content = content
      reflection.value.mood = mood
      reflection.value.updatedAt = Date.now()
      await reflectionsDB.update(reflection.value)
    } else {
      const newReflection: Reflection = {
        id: generateId(),
        date: currentDate.value,
        content,
        mood,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
      await reflectionsDB.add(newReflection)
      reflection.value = newReflection
    }
  }
  
  return {
    // 状态
    isInitialized,
    currentDate,
    records,
    activeRecord,
    todos,
    plans,
    reflection,
    
    // 计算属性
    todayRecords,
    todayTodos,
    todayPlans,
    
    // 方法
    initialize,
    loadTodayData,
    startTimer,
    stopTimer,
    updateRecord,
    deleteRecord,
    addTodo,
    toggleTodo,
    deleteTodo,
    addPlan,
    updatePlan,
    deletePlan,
    saveReflection
  }
})
