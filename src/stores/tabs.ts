import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

export interface Tab {
  key: string // 唯一标识，用于关闭和切换
  title: string // 显示的标题
  path: string // 路由路径
  closable: boolean // 是否可关闭
}

export const useTabsStore = defineStore('tabs', () => {
  const tabs = ref<Tab[]>([])
  const activeTabKey = ref<string>('')

  // 添加标签页
  const addTab = (route: RouteLocationNormalizedLoaded) => {
    const key = route.path
    const title = (route.meta.title as string) || '未命名'

    // 不添加登录、注册、404等页面
    if (['/login', '/register', '/403', '/404'].some(p => route.path.startsWith(p))) {
      return
    }

    // 检查是否已存在
    const existingTab = tabs.value.find(t => t.key === key)
    if (existingTab) {
      activeTabKey.value = key
      return
    }

    // 添加新标签
    const newTab: Tab = {
      key,
      title,
      path: route.path,
      closable: route.path !== '/dashboard' // 仪表盘不可关闭
    }

    tabs.value.push(newTab)
    activeTabKey.value = key
  }

  // 删除标签页
  const removeTab = (key: string) => {
    const index = tabs.value.findIndex(t => t.key === key)
    if (index === -1) return null

    const tab = tabs.value[index]
    tabs.value.splice(index, 1)

    // 如果删除的是当前激活标签，需要切换到相邻标签
    if (activeTabKey.value === key && tabs.value.length > 0) {
      const newIndex = index < tabs.value.length ? index : index - 1
      return tabs.value[newIndex]?.path || '/dashboard'
    }

    return null
  }

  // 设置激活标签
  const setActiveTab = (key: string) => {
    activeTabKey.value = key
  }

  // 关闭其他标签
  const closeOtherTabs = (key: string) => {
    tabs.value = tabs.value.filter(t => t.key === key || !t.closable)
    activeTabKey.value = key
  }

  // 关闭所有标签
  const closeAllTabs = () => {
    tabs.value = tabs.value.filter(t => !t.closable)
    if (tabs.value.length > 0) {
      activeTabKey.value = tabs.value[0].key
      return tabs.value[0].path
    }
    return '/dashboard'
  }

  // 关闭右侧标签
  const closeRightTabs = (key: string) => {
    const index = tabs.value.findIndex(t => t.key === key)
    if (index === -1) return

    tabs.value = tabs.value.slice(0, index + 1).concat(
      tabs.value.slice(index + 1).filter(t => !t.closable)
    )
  }

  return {
    tabs,
    activeTabKey,
    addTab,
    removeTab,
    setActiveTab,
    closeOtherTabs,
    closeAllTabs,
    closeRightTabs
  }
})
