<template>
  <el-container class="layout-container">
    <el-aside width="240px" class="aside-menu">
      <div class="aside-header">
        <el-icon :size="24" color="#fff"><FolderChecked /></el-icon>
        <span class="system-title">BID-DOC</span>
      </div>
      <el-menu
        router
        :default-active="$route.path"
        class="el-menu-vertical"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        <el-menu-item index="/folders">
          <el-icon><Folder /></el-icon>
          <span>文档管理</span>
        </el-menu-item>
        <el-sub-menu index="/documents">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>文档中心</span>
          </template>
          <el-menu-item index="/documents">文档列表</el-menu-item>
          <el-menu-item index="/documents/stats">文档统计</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/projects">
          <el-icon><Briefcase /></el-icon>
          <span>项目管理</span>
        </el-menu-item>
        <el-menu-item index="/approvals">
          <el-icon><CircleCheck /></el-icon>
          <span>审批任务</span>
        </el-menu-item>
        <el-menu-item index="/notifications">
          <el-icon><Bell /></el-icon>
          <span>通知中心</span>
        </el-menu-item>
        <el-sub-menu index="/system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/departments">部门管理</el-menu-item>
          <el-menu-item index="/system/users">用户管理</el-menu-item>
          <el-menu-item index="/system/roles">角色管理</el-menu-item>
          <el-menu-item index="/system/tags">标签管理</el-menu-item>
          <el-menu-item index="/system/audit">审计日志</el-menu-item>
          <el-menu-item index="/system/checklist-templates">清单模板</el-menu-item>
          <el-menu-item index="/system/workflow-definitions">流程定义</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header-section">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-profile">
              <el-avatar :size="32" class="user-avatar">
                {{ userInitials }}
              </el-avatar>
              <span class="username">{{ displayName }}</span>
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人信息</el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <span class="logout-text">退出登录</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 标签页栏 -->
      <div class="tabs-bar" v-if="tabsStore.tabs.length > 0">
        <div class="tabs-container">
          <div
            v-for="tab in tabsStore.tabs"
            :key="tab.key"
            :class="['tab-item', { active: tab.key === tabsStore.activeTabKey }]"
            @click="handleTabClick(tab)"
            @contextmenu.prevent="handleTabContextMenu($event, tab)"
          >
            <span class="tab-title">{{ tab.title }}</span>
            <el-icon
              v-if="tab.closable"
              class="tab-close"
              @click.stop="handleTabClose(tab)"
            >
              <Close />
            </el-icon>
          </div>
        </div>
        <el-dropdown trigger="click" class="tabs-actions">
          <el-button :icon="ArrowDown" size="small" circle />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleCloseOthers">关闭其他</el-dropdown-item>
              <el-dropdown-item @click="handleCloseRight">关闭右侧</el-dropdown-item>
              <el-dropdown-item divided @click="handleCloseAll">关闭所有</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  Odometer, Folder, Setting, FolderChecked,
  ArrowDown, Close, Document, Briefcase,
  CircleCheck, Bell
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { useTabsStore } from '@/stores/tabs'
import type { Tab } from '@/stores/tabs'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const tabsStore = useTabsStore()

const displayName = computed(() => {
  return authStore.user?.realName || authStore.user?.username || '用户'
})

const userInitials = computed(() => {
  const name = displayName.value
  return name.charAt(0).toUpperCase()
})

// 监听路由变化，自动添加标签
watch(() => route.path, () => {
  tabsStore.addTab(route)
}, { immediate: true })

// 标签页点击
const handleTabClick = (tab: Tab) => {
  if (route.path !== tab.path) {
    router.push(tab.path)
  }
}

// 标签页关闭
const handleTabClose = (tab: Tab) => {
  const targetPath = tabsStore.removeTab(tab.key)
  if (targetPath) {
    router.push(targetPath)
  }
}

// 右键菜单当前标签
let contextMenuTab: Tab | null = null

const handleTabContextMenu = (_event: MouseEvent, tab: Tab) => {
  contextMenuTab = tab
  // 这里可以显示自定义右键菜单，暂时使用下拉菜单代替
}

// 关闭其他标签
const handleCloseOthers = () => {
  if (!contextMenuTab && tabsStore.activeTabKey) {
    const activeTab = tabsStore.tabs.find(t => t.key === tabsStore.activeTabKey)
    if (activeTab) {
      tabsStore.closeOtherTabs(activeTab.key)
    }
  } else if (contextMenuTab) {
    tabsStore.closeOtherTabs(contextMenuTab.key)
    if (route.path !== contextMenuTab.path) {
      router.push(contextMenuTab.path)
    }
  }
}

// 关闭右侧标签
const handleCloseRight = () => {
  if (!contextMenuTab && tabsStore.activeTabKey) {
    tabsStore.closeRightTabs(tabsStore.activeTabKey)
  } else if (contextMenuTab) {
    tabsStore.closeRightTabs(contextMenuTab.key)
  }
}

// 关闭所有标签
const handleCloseAll = () => {
  const targetPath = tabsStore.closeAllTabs()
  if (route.path !== targetPath) {
    router.push(targetPath)
  }
}

const handleCommand = (command: string) => {
  if (command === 'logout') {
    handleLogout()
  } else if (command === 'profile') {
    ElMessage.info('功能开发中...')
  }
}

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await authStore.logout()
      ElMessage.success('退出成功')
      router.push('/login')
    } catch (error) {
      console.error(error)
    }
  }).catch(() => {})
}

onMounted(() => {
  // 初始化时添加当前路由为标签
  tabsStore.addTab(route)
})
</script>

<style scoped>
.layout-container {
  height: 100vh;
}
.aside-menu {
  background-color: #304156;
  transition: width 0.3s;
  box-shadow: 2px 0 6px rgba(0,21,41,.35);
  z-index: 10;
}
.aside-header {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background-color: #2b2f3a;
  color: #fff;
  gap: 12px;
}
.system-title {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 1px;
}
.header-section {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
}
.user-profile {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 0 8px;
  height: 100%;
  transition: background 0.3s;
}
.user-profile:hover {
  background-color: #f6f6f6;
}
.user-avatar {
  background-color: #409EFF;
  margin-right: 8px;
}
.username {
  font-size: 14px;
  color: #606266;
}
.logout-text {
  color: #f56c6c;
}

/* 标签页栏样式 */
.tabs-bar {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 12px;
  gap: 8px;
  height: 40px;
  overflow: hidden;
}

.tabs-container {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  overflow-y: hidden;
}

.tabs-container::-webkit-scrollbar {
  height: 3px;
}

.tabs-container::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 2px;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f5f7fa;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  max-width: 180px;
  user-select: none;
}

.tab-item:hover {
  background: #ecf5ff;
  border-color: #c6e2ff;
}

.tab-item.active {
  background: #409eff;
  border-color: #409eff;
  color: #fff;
}

.tab-title {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tab-item.active .tab-title {
  color: #fff;
  font-weight: 500;
}

.tab-close {
  font-size: 12px;
  padding: 2px;
  border-radius: 2px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.tab-close:hover {
  background: rgba(0, 0, 0, 0.1);
}

.tab-item.active .tab-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.tabs-actions {
  flex-shrink: 0;
}

.main-content {
  background-color: #f0f2f5;
  padding: 20px;
}
.el-menu {
  border-right: none;
}
</style>
