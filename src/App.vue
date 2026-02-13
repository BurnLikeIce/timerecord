<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <div class="app-container">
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
              </n-layout-sider>
              <n-layout-content class="content">
                <router-view />
              </n-layout-content>
            </n-layout>
          </div>
        </n-notification-provider>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NIcon } from 'naive-ui'
import type { MenuOption } from 'naive-ui'
import {
  HomeOutline,
  AnalyticsOutline,
  SettingsOutline
} from '@vicons/ionicons5'
import { useStore } from '@/stores'

const router = useRouter()
const route = useRoute()
const store = useStore()
const collapsed = ref(false)

// 初始化数据
store.initialize()

const themeOverrides = {
  common: {
    primaryColor: '#18a058',
    primaryColorHover: '#36ad6a',
    primaryColorPressed: '#0c7a43'
  }
}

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

const currentKey = computed(() => {
  if (route.name === 'home') return 'home'
  if (route.name === 'analysis') return 'analysis'
  if (route.name === 'settings') return 'settings'
  return 'home'
})

function handleMenuClick(key: string) {
  router.push({ name: key })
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
