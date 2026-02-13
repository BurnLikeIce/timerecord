import { supabase } from '@/lib/supabase'
import type { TimeRecord, Todo, Plan, Reflection, CategoryType } from '@/types'

// 生成唯一 ID
export function generateId(): string {
  return crypto.randomUUID()
}

// 时间记录操作
export const recordsDB = {
  async add(record: Omit<TimeRecord, 'id'> & { id?: string }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    
    const { data, error } = await supabase
      .from('records')
      .insert({
        id: record.id,
        user_id: user.id,
        start_time: new Date(record.startTime).toISOString(),
        end_time: record.endTime ? new Date(record.endTime).toISOString() : null,
        activity: record.activity,
        category: record.category,
        note: record.note
      })
      .select()
      .single()
    
    if (error) throw error
    return data.id
  },
  
  async update(record: TimeRecord) {
    const { error } = await supabase
      .from('records')
      .update({
        start_time: new Date(record.startTime).toISOString(),
        end_time: record.endTime ? new Date(record.endTime).toISOString() : null,
        activity: record.activity,
        category: record.category,
        note: record.note
      })
      .eq('id', record.id)
    
    if (error) throw error
  },
  
  async delete(id: string) {
    const { error } = await supabase.from('records').delete().eq('id', id)
    if (error) throw error
  },
  
  async get(id: string) {
    const { data, error } = await supabase
      .from('records')
      .select()
      .eq('id', id)
      .single()
    
    if (error) return null
    return transformRecord(data)
  },
  
  async getAll() {
    const { data, error } = await supabase
      .from('records')
      .select()
      .order('start_time', { ascending: true })
    
    if (error) return []
    return data.map(transformRecord)
  },
  
  async getByDateRange(start: number, end: number) {
    const { data, error } = await supabase
      .from('records')
      .select()
      .gte('start_time', new Date(start).toISOString())
      .lte('start_time', new Date(end).toISOString())
      .order('start_time', { ascending: true })
    
    if (error) return []
    return data.map(transformRecord)
  },
  
  async getActive() {
    const { data, error } = await supabase
      .from('records')
      .select()
      .is('end_time', null)
      .single()
    
    if (error) return null
    return transformRecord(data)
  }
}

// Todo 操作
export const todosDB = {
  async add(todo: Omit<Todo, 'id'> & { id?: string }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    
    const { data, error } = await supabase
      .from('todos')
      .insert({
        id: todo.id,
        user_id: user.id,
        content: todo.content,
        done: todo.done,
        priority: todo.priority,
        due_date: todo.dueDate,
        completed_at: todo.completedAt ? new Date(todo.completedAt).toISOString() : null
      })
      .select()
      .single()
    
    if (error) throw error
    return data.id
  },
  
  async update(todo: Todo) {
    const { error } = await supabase
      .from('todos')
      .update({
        content: todo.content,
        done: todo.done,
        priority: todo.priority,
        completed_at: todo.completedAt ? new Date(todo.completedAt).toISOString() : null
      })
      .eq('id', todo.id)
    
    if (error) throw error
  },
  
  async delete(id: string) {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (error) throw error
  },
  
  async getByDate(date: string) {
    const { data, error } = await supabase
      .from('todos')
      .select()
      .eq('due_date', date)
    
    if (error) return []
    return data.map(transformTodo)
  },
  
  async getAll() {
    const { data, error } = await supabase
      .from('todos')
      .select()
      .order('created_at', { ascending: true })
    
    if (error) return []
    return data.map(transformTodo)
  }
}

// 计划操作
export const plansDB = {
  async add(plan: Omit<Plan, 'id'> & { id?: string }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    
    const { data, error } = await supabase
      .from('plans')
      .insert({
        id: plan.id,
        user_id: user.id,
        date: plan.date,
        start_time: plan.startTime,
        end_time: plan.endTime,
        activity: plan.activity,
        category: plan.category,
        note: plan.note
      })
      .select()
      .single()
    
    if (error) throw error
    return data.id
  },
  
  async update(plan: Plan) {
    const { error } = await supabase
      .from('plans')
      .update({
        start_time: plan.startTime,
        end_time: plan.endTime,
        activity: plan.activity,
        category: plan.category,
        note: plan.note
      })
      .eq('id', plan.id)
    
    if (error) throw error
  },
  
  async delete(id: string) {
    const { error } = await supabase.from('plans').delete().eq('id', id)
    if (error) throw error
  },
  
  async getByDate(date: string) {
    const { data, error } = await supabase
      .from('plans')
      .select()
      .eq('date', date)
      .order('start_time', { ascending: true })
    
    if (error) return []
    return data.map(transformPlan)
  },
  
  async getAll() {
    const { data, error } = await supabase
      .from('plans')
      .select()
      .order('date', { ascending: true })
    
    if (error) return []
    return data.map(transformPlan)
  }
}

// 感悟操作
export const reflectionsDB = {
  async add(reflection: Omit<Reflection, 'id'> & { id?: string }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    
    const { data, error } = await supabase
      .from('reflections')
      .insert({
        id: reflection.id,
        user_id: user.id,
        date: reflection.date,
        content: reflection.content,
        mood: reflection.mood
      })
      .select()
      .single()
    
    if (error) throw error
    return data.id
  },
  
  async update(reflection: Reflection) {
    const { error } = await supabase
      .from('reflections')
      .update({
        content: reflection.content,
        mood: reflection.mood
      })
      .eq('id', reflection.id)
    
    if (error) throw error
  },
  
  async delete(id: string) {
    const { error } = await supabase.from('reflections').delete().eq('id', id)
    if (error) throw error
  },
  
  async getByDate(date: string) {
    const { data, error } = await supabase
      .from('reflections')
      .select()
      .eq('date', date)
      .single()
    
    if (error) return null
    return transformReflection(data)
  },
  
  async getAll() {
    const { data, error } = await supabase
      .from('reflections')
      .select()
      .order('date', { ascending: true })
    
    if (error) return []
    return data.map(transformReflection)
  }
}

// 数据转换函数
function transformRecord(data: any): TimeRecord {
  return {
    id: data.id,
    startTime: new Date(data.start_time).getTime(),
    endTime: data.end_time ? new Date(data.end_time).getTime() : null,
    activity: data.activity,
    category: data.category as CategoryType,
    note: data.note || '',
    createdAt: new Date(data.created_at).getTime(),
    updatedAt: new Date(data.updated_at).getTime()
  }
}

function transformTodo(data: any): Todo {
  return {
    id: data.id,
    content: data.content,
    done: data.done,
    priority: data.priority as 'high' | 'medium' | 'low',
    dueDate: data.due_date,
    createdAt: new Date(data.created_at).getTime(),
    completedAt: data.completed_at ? new Date(data.completed_at).getTime() : null
  }
}

function transformPlan(data: any): Plan {
  return {
    id: data.id,
    date: data.date,
    startTime: data.start_time,
    endTime: data.end_time,
    activity: data.activity,
    category: data.category as CategoryType,
    note: data.note || '',
    createdAt: new Date(data.created_at).getTime()
  }
}

function transformReflection(data: any): Reflection {
  return {
    id: data.id,
    date: data.date,
    content: data.content,
    mood: data.mood as 'great' | 'good' | 'normal' | 'bad' | 'terrible',
    createdAt: new Date(data.created_at).getTime(),
    updatedAt: new Date(data.updated_at).getTime()
  }
}
