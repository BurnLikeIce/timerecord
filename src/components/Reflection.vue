<template>
  <n-card title="今日感悟" :bordered="false">
    <div class="reflection-content">
      <div class="mood-selector">
        <span>心情：</span>
        <n-button
          v-for="mood in moods"
          :key="mood.value"
          :type="currentMood === mood.value ? 'primary' : 'default'"
          size="small"
          @click="currentMood = mood.value"
        >
          {{ mood.emoji }} {{ mood.label }}
        </n-button>
      </div>
      
      <n-input
        v-model:value="content"
        type="textarea"
        placeholder="记录今天的感悟和思考..."
        :rows="4"
        @blur="handleSave"
      />
      
      <div class="save-hint">
        <n-text depth="3">自动保存</n-text>
      </div>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useStore } from '@/stores'

const store = useStore()

const moods: Array<{ value: 'great' | 'good' | 'normal' | 'bad' | 'terrible', emoji: string, label: string }> = [
  { value: 'great', emoji: '😄', label: '很棒' },
  { value: 'good', emoji: '🙂', label: '不错' },
  { value: 'normal', emoji: '😐', label: '一般' },
  { value: 'bad', emoji: '😕', label: '不好' },
  { value: 'terrible', emoji: '😢', label: '糟糕' }
]

const content = ref(store.reflection?.content || '')
const currentMood = ref<'great' | 'good' | 'normal' | 'bad' | 'terrible'>(
  store.reflection?.mood || 'normal'
)

let saveTimer: number | null = null

watch(() => store.reflection, (newVal) => {
  if (newVal) {
    content.value = newVal.content
    currentMood.value = newVal.mood
  }
})

function handleSave() {
  if (saveTimer) {
    clearTimeout(saveTimer)
  }
  
  saveTimer = window.setTimeout(async () => {
    await store.saveReflection(content.value, currentMood.value)
  }, 500)
}
</script>

<style scoped>
.reflection-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mood-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.save-hint {
  text-align: right;
  font-size: 12px;
}
</style>
