<template>
  <div class="settings-page">
    <n-card title="设置" :bordered="false">
      <n-form :model="form" label-placement="left" label-width="120">
        <n-divider>AI 配置</n-divider>
        
        <n-form-item label="AI 提供商">
          <n-radio-group v-model:value="form.aiProvider">
            <n-radio-button value="claude">Claude</n-radio-button>
            <n-radio-button value="openai">OpenAI</n-radio-button>
          </n-radio-group>
        </n-form-item>
        
        <n-form-item label="API Key">
          <n-input 
            v-model:value="form.apiKey" 
            type="password"
            placeholder="输入你的 API Key"
            show-password-on="click"
          />
        </n-form-item>
        
        <n-divider>数据管理</n-divider>
        
        <n-form-item label="导出数据">
          <n-space>
            <n-button @click="handleExport('json')">导出 JSON</n-button>
            <n-button @click="handleExport('csv')">导出 CSV</n-button>
          </n-space>
        </n-form-item>
        
        <n-form-item label="导入数据">
          <n-upload
            :custom-request="handleImport"
            :show-file-list="false"
            accept=".json"
          >
            <n-button>选择文件</n-button>
          </n-upload>
        </n-form-item>
        
        <n-divider>云同步</n-divider>
        
        <n-form-item label="同步方式">
          <n-select 
            v-model:value="form.syncProvider" 
            :options="syncOptions"
          />
        </n-form-item>
        
        <n-alert v-if="form.syncProvider !== 'none'" type="info" style="margin-bottom: 16px;">
          云同步功能开发中，敬请期待
        </n-alert>
        
        <n-form-item>
          <n-button type="primary" @click="handleSave">保存设置</n-button>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useMessage } from 'naive-ui'
import type { UploadCustomRequestOptions } from 'naive-ui'
import { recordsDB, todosDB, plansDB, reflectionsDB, initDB } from '@/db'
import type { TimeRecord, Settings } from '@/types'

const message = useMessage()

const form = ref<Settings>({
  aiProvider: 'claude',
  apiKey: '',
  syncProvider: 'none'
})

const syncOptions = [
  { label: '不同步', value: 'none' },
  { label: 'Dropbox', value: 'dropbox' },
  { label: 'OneDrive', value: 'onedrive' }
]

onMounted(() => {
  const settings = localStorage.getItem('timerecord-settings')
  if (settings) {
    form.value = { ...form.value, ...JSON.parse(settings) }
  }
})

function handleSave() {
  localStorage.setItem('timerecord-settings', JSON.stringify(form.value))
  message.success('设置已保存')
}

async function handleExport(format: 'json' | 'csv') {
  await initDB()
  
  const data = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    records: await recordsDB.getAll(),
    todos: await todosDB.getAll(),
    plans: await plansDB.getAll(),
    reflections: await reflectionsDB.getAll()
  }
  
  if (format === 'json') {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    downloadFile(blob, `timerecord-${Date.now()}.json`)
  } else {
    // 导出记录为 CSV
    const csv = recordsToCSV(data.records)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    downloadFile(blob, `timerecord-records-${Date.now()}.csv`)
  }
  
  message.success('导出成功')
}

function recordsToCSV(records: TimeRecord[]) {
  const headers = ['开始时间', '结束时间', '活动', '分类', '备注']
  const rows = records.map(r => [
    new Date(r.startTime).toLocaleString(),
    r.endTime ? new Date(r.endTime).toLocaleString() : '',
    r.activity,
    r.category,
    r.note
  ])
  
  return [headers, ...rows].map(row => row.join(',')).join('\n')
}

function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

async function handleImport({ file }: UploadCustomRequestOptions) {
  try {
    const text = await file.file?.text()
    if (!text) return
    
    const data = JSON.parse(text)
    
    if (data.records) {
      for (const record of data.records) {
        await recordsDB.add(record)
      }
    }
    
    if (data.todos) {
      for (const todo of data.todos) {
        await todosDB.add(todo)
      }
    }
    
    if (data.plans) {
      for (const plan of data.plans) {
        await plansDB.add(plan)
      }
    }
    
    if (data.reflections) {
      for (const reflection of data.reflections) {
        await reflectionsDB.add(reflection)
      }
    }
    
    message.success('导入成功，刷新页面以查看')
  } catch (error) {
    message.error('导入失败，请检查文件格式')
  }
}
</script>

<style scoped>
.settings-page {
  max-width: 600px;
  margin: 0 auto;
}
</style>
