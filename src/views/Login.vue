<template>
  <div class="login-container">
    <n-card class="login-card" title="时间记录">
      <div class="login-content">
        <n-form ref="formRef" :model="form" :rules="rules">
          <n-form-item path="email" label="邮箱地址">
            <n-input
              v-model:value="form.email"
              placeholder="请输入邮箱地址"
              size="large"
              @keyup.enter="handleLogin"
            />
          </n-form-item>
          <n-button
            type="primary"
            size="large"
            block
            :loading="loading"
            @click="handleLogin"
          >
            发送登录链接
          </n-button>
        </n-form>
        
        <n-divider>或</n-divider>
        
        <n-button
          quaternary
          block
          @click="handleLocalMode"
        >
          本地模式（不登录）
        </n-button>
      </div>
      
      <div v-if="sent" class="email-sent">
        <n-alert type="success" title="邮件已发送">
          请检查你的邮箱 {{ form.email }}，点击邮件中的链接完成登录。
        </n-alert>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, type FormInst, type FormRules } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()

const formRef = ref<FormInst | null>(null)
const form = ref({
  email: ''
})
const loading = ref(false)
const sent = ref(false)

const rules: FormRules = {
  email: [
    {
      required: true,
      message: '请输入邮箱地址'
    },
    {
      type: 'email',
      message: '请输入有效的邮箱地址'
    }
  ]
}

async function handleLogin() {
  await formRef.value?.validate()
  
  loading.value = true
  const { error } = await authStore.signInWithMagicLink(form.value.email)
  loading.value = false
  
  if (error) {
    message.error(error.message)
  } else {
    sent.value = true
    message.success('登录链接已发送到你的邮箱')
  }
}

function handleLocalMode() {
  // 设置本地模式标记
  localStorage.setItem('localMode', 'true')
  router.push('/')
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  width: 400px;
  max-width: 90vw;
}

.login-content {
  padding: 20px 0;
}

.email-sent {
  margin-top: 20px;
}
</style>
