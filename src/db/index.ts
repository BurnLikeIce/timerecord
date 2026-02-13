import { openDB, DBSchema, IDBPDatabase } from 'idb'
import type { TimeRecord, Todo, Plan, Reflection } from '@/types'

interface TimeRecordDB extends DBSchema {
  records: {
    key: string
    value: TimeRecord
    indexes: { 'by-date': string; 'by-category': string }
  }
  todos: {
    key: string
    value: Todo
    indexes: { 'by-date': string; 'by-done': number }
  }
  plans: {
    key: string
    value: Plan
    indexes: { 'by-date': string }
  }
  reflections: {
    key: string
    value: Reflection
    indexes: { 'by-date': string }
  }
}

let db: IDBPDatabase<TimeRecordDB> | null = null

export async function initDB() {
  if (db) return db
  
  db = await openDB<TimeRecordDB>('timerecord', 1, {
    upgrade(database) {
      // 时间记录表
      const recordStore = database.createObjectStore('records', { keyPath: 'id' })
      recordStore.createIndex('by-date', 'startTime')
      recordStore.createIndex('by-category', 'category')

      // Todo 表
      const todoStore = database.createObjectStore('todos', { keyPath: 'id' })
      todoStore.createIndex('by-date', 'dueDate')
      todoStore.createIndex('by-done', 'done')

      // 计划日程表
      const planStore = database.createObjectStore('plans', { keyPath: 'id' })
      planStore.createIndex('by-date', 'date')

      // 感悟表
      const reflectionStore = database.createObjectStore('reflections', { keyPath: 'id' })
      reflectionStore.createIndex('by-date', 'date')
    },
  })
  
  return db
}

// 时间记录操作
export const recordsDB = {
  async add(record: TimeRecord) {
    const database = await initDB()
    return database.add('records', record)
  },
  
  async update(record: TimeRecord) {
    const database = await initDB()
    return database.put('records', record)
  },
  
  async delete(id: string) {
    const database = await initDB()
    return database.delete('records', id)
  },
  
  async get(id: string) {
    const database = await initDB()
    return database.get('records', id)
  },
  
  async getAll() {
    const database = await initDB()
    return database.getAll('records')
  },
  
  async getByDateRange(start: number, end: number) {
    const database = await initDB()
    const all = await database.getAll('records')
    return all.filter(r => r.startTime >= start && r.startTime <= end)
  },
  
  async getActive() {
    const database = await initDB()
    const all = await database.getAll('records')
    return all.find(r => r.endTime === null)
  }
}

// Todo 操作
export const todosDB = {
  async add(todo: Todo) {
    const database = await initDB()
    return database.add('todos', todo)
  },
  
  async update(todo: Todo) {
    const database = await initDB()
    return database.put('todos', todo)
  },
  
  async delete(id: string) {
    const database = await initDB()
    return database.delete('todos', id)
  },
  
  async getByDate(date: string) {
    const database = await initDB()
    const all = await database.getAll('todos')
    return all.filter(t => t.dueDate === date)
  },
  
  async getAll() {
    const database = await initDB()
    return database.getAll('todos')
  }
}

// 计划操作
export const plansDB = {
  async add(plan: Plan) {
    const database = await initDB()
    return database.add('plans', plan)
  },
  
  async update(plan: Plan) {
    const database = await initDB()
    return database.put('plans', plan)
  },
  
  async delete(id: string) {
    const database = await initDB()
    return database.delete('plans', id)
  },
  
  async getByDate(date: string) {
    const database = await initDB()
    const all = await database.getAll('plans')
    return all.filter(p => p.date === date)
  },
  
  async getAll() {
    const database = await initDB()
    return database.getAll('plans')
  }
}

// 感悟操作
export const reflectionsDB = {
  async add(reflection: Reflection) {
    const database = await initDB()
    return database.add('reflections', reflection)
  },
  
  async update(reflection: Reflection) {
    const database = await initDB()
    return database.put('reflections', reflection)
  },
  
  async delete(id: string) {
    const database = await initDB()
    return database.delete('reflections', id)
  },
  
  async getByDate(date: string) {
    const database = await initDB()
    return database.getFromIndex('reflections', 'by-date', date)
  },
  
  async getAll() {
    const database = await initDB()
    return database.getAll('reflections')
  }
}

// 生成唯一 ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}
