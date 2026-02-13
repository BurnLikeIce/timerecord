<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <!-- 加载中 -->
          <div v-if="authStore.loading" class="loading-container">
            <n-spin size="large" />
          </div>
          <!-- 主应用 -->
          <div v-else-if="showApp" class="app-container">
            <n-layout has-sider>
              <n-layout-sider
                bordered
                :collapsed="collapsed"
                collapse-mode="width"
                :collapsed-width="64"
                :width="200"
                show-trigger
                @collapse="collapsed = true"
                @expand="collapsed = false"
                class="sider"
              >
                <div class="logo">
                  <span v-if="!collapsed">⏱️ 时间记录</span>
                  <span v-else>⏱️</span>
                </div>
                <n-menu
                  :collapsed="collapsed"
                  :collapsed-width="64"
                  :collapsed-icon-size="22"
                  :options="menuOptions"
                  :value="currentKey"
                  @update:value="handleMenuClick"
                />
                <!-- 用户信息 -->
                <div class="user-info" v-if="authStore.isLoggedIn">
                  <n-dropdown :options="userOptions" @select="handleUserAction">
                    <n-button quaternary size="small">
                      {{ authStore.user?.email }}
                    </n-button>
                  </n-dropdown>
                </div>
              </n-layout-sider>
              <n-layout-content class="content">
                <router-view />
              </n-layout-content>
            </n-layout>
          </div>
          <!-- 登录页面 -->
          <router-view v-else />
        </n-notification-provider>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NIcon, useMessage } from 'naive-ui'
import type { MenuOption, DropdownOption } from 'naive-ui'
import {
  HomeOutline,
  AnalyticsOutline,
  SettingsOutline
} from '@vicons/ionicons5'
import { useStore } from '@/stores'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const store = useStore()
const authStore = useAuthStore()
const collapsed = ref(false)

const themeOverrides = {
  common: {
    primaryColor: '#18a058',
    primaryColorHover: '#36ad6a',
    primaryColorPressed: '#0c7a43'
  }
}

// 是否显示主应用（已登录或本地模式）
const showApp = computed(() => {
  const localMode = localStorage.getItem('localMode') === 'true'
  return authStore.isLoggedIn || localMode
})

// 初始化数据
function initStore() {
  if (showApp.value) {
    store.initialize()
  }
}

// 监听认证状态变化
import { watch } from 'vue'
watch(showApp, (val) => {
  if (val) {
    store.initialize()
  }
}, { immediate: true })

function renderIcon(icon: any) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

const menuOptions: MenuOption[] = [
  {
    label: '今日',
    key: 'home',
    icon: renderIcon(HomeOutline)
  },
  {
    label: 'AI 分析',
    key: 'analysis',
    icon: renderIcon(AnalyticsOutline)
  },
  {
    label: '设置',
    key: 'settings',
    icon: renderIcon(SettingsOutline)
  }
]

const userOptions: DropdownOption[] = [
  {
    label: '退出登录',
    key: 'logout'
  }
]

const currentKey = computed(() => {
  if (route.name === 'home') return 'home'
  if (route.name === 'analysis') return 'analysis'
  if (route.name === 'settings') return 'settings'
  return 'home'
})

function handleMenuClick(key: string) {
  router.push({ name: key })
}

async function handleUserAction(key: string) {
  if (key === 'logout') {
    const { error } = await authStore.signOut()
    if (error) {
      message.error(error.message)
    } else {
      localStorage.removeItem('localMode')
      router.push({ name: 'login' })
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
}

.app-container {
  height: 100%;
}

.loading-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sider {
  background: #fff;
}

.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  color: #18a058;
  border-bottom: 1px solid #e0e0e6;
}

.user-info {
  position: absolute;
  bottom: 16px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  padding: 0 12px;
}

.content {
  padding: 20px;
  background: #f5f7f9;
  height: 100%;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .sider {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 100;
  }
  
  .content {
    margin-left: 64px;
  }
}
</style>
