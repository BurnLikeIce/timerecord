<template>
  <div class="callback-container">
    <n-spin size="large" />
    <p>正在验证登录...</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

onMounted(async () => {
  // Supabase 会自动处理 OAuth 回调
  // 等待认证状态更新
  await authStore.initialize()
  
  if (authStore.isLoggedIn) {
    router.replace({ name: 'home' })
  } else {
    router.replace({ name: 'login' })
  }
})
</script>

<style scoped>
.callback-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}
</style>
