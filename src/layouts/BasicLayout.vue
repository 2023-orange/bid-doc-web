<template>
  <el-container class="layout-container">
    <!-- 优化后的侧边栏 -->
    <el-aside :width="isCollapsed ? '64px' : '240px'" class="aside-menu">
      <!-- Logo区域 -->
      <div class="aside-header">
        <transition name="logo-fade">
          <el-icon v-if="!isCollapsed" :size="28" class="logo-icon">
            <FolderChecked />
          </el-icon>
        </transition>
        <transition name="title-fade">
          <span v-if="!isCollapsed" class="system-title">BID-DOC</span>
        </transition>
      </div>

      <!-- 菜单导航 -->
      <el-scrollbar class="menu-scrollbar">
        <el-menu
          router
          :default-active="$route.path"
          :collapse="isCollapsed"
          :collapse-transition="false"
          class="main-menu"
        >
          <!-- 核心功能区 -->
          <div class="menu-section">
            <div v-if="!isCollapsed" class="section-title">核心功能</div>
            <el-menu-item index="/dashboard">
              <el-icon><HomeFilled /></el-icon>
              <template #title>仪表盘</template>
            </el-menu-item>

            <el-menu-item index="/folders">
              <el-icon><FolderOpened /></el-icon>
              <template #title>文档管理</template>
            </el-menu-item>

            <el-sub-menu index="documents">
              <template #title>
                <el-icon><DocumentCopy /></el-icon>
                <span>文档中心</span>
              </template>
              <el-menu-item index="/documents">文档库</el-menu-item>
              <el-menu-item index="/documents/my">我的文档</el-menu-item>
              <el-menu-item index="/documents/shared">共享文档</el-menu-item>
            </el-sub-menu>

            <el-menu-item index="/projects">
              <el-icon><Briefcase /></el-icon>
              <template #title>项目管理</template>
            </el-menu-item>

            <el-menu-item index="/approvals">
              <el-icon><CircleCheck /></el-icon>
              <template #title>审批任务</template>
            </el-menu-item>

            <el-menu-item index="/notifications">
              <el-icon><Bell /></el-icon>
              <template #title>通知中心</template>
            </el-menu-item>
          </div>

          <!-- 系统管理区 -->
          <div class="menu-section">
            <div v-if="!isCollapsed" class="section-title">系统管理</div>

            <el-sub-menu index="system">
              <template #title>
                <el-icon><Setting /></el-icon>
                <span>系统管理</span>
              </template>
              <el-menu-item index="/system/departments">
                <el-icon><OfficeBuilding /></el-icon>
                <span>部门管理</span>
              </el-menu-item>
              <el-menu-item index="/system/users">
                <el-icon><User /></el-icon>
                <span>用户管理</span>
              </el-menu-item>
              <el-menu-item index="/system/roles">
                <el-icon><UserFilled /></el-icon>
                <span>角色管理</span>
              </el-menu-item>
              <el-menu-item index="/system/tags">
                <el-icon><PriceTag /></el-icon>
                <span>标签管理</span>
              </el-menu-item>
              <el-menu-item index="/system/audit">
                <el-icon><View /></el-icon>
                <span>审计日志</span>
              </el-menu-item>
              <el-menu-item index="/system/checklist-templates">
                <el-icon><List /></el-icon>
                <span>清单模板</span>
              </el-menu-item>
              <el-menu-item index="/system/workflows">
                <el-icon><Connection /></el-icon>
                <span>流程定义</span>
              </el-menu-item>
            </el-sub-menu>
          </div>
        </el-menu>
      </el-scrollbar>

      <!-- 折叠按钮 -->
      <div class="collapse-trigger" @click="toggleCollapse">
        <el-icon>
          <DArrowLeft v-if="!isCollapsed" />
          <DArrowRight v-else />
        </el-icon>
      </div>
    </el-aside>

    <el-container class="main-container">
      <!-- 顶部栏 -->
      <el-header class="header-section">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <!-- 全局搜索 -->
          <el-tooltip content="全局搜索 (Ctrl+K)" placement="bottom">
            <el-button :icon="Search" circle class="icon-button" />
          </el-tooltip>

          <!-- 通知 -->
          <el-badge :value="3" :max="99" class="notification-badge">
            <el-button :icon="Bell" circle class="icon-button" @click="handleNotificationClick" />
          </el-badge>

          <!-- 用户下拉 -->
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-profile">
              <el-avatar :size="36" class="user-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div v-if="!isCollapsed" class="user-info">
                <span class="username">{{ displayName }}</span>
                <span class="user-role">{{ userRole }}</span>
              </div>
              <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item command="settings">
                  <el-icon><Setting /></el-icon>
                  系统设置
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon style="color: #f56c6c"><SwitchButton /></el-icon>
                  <span style="color: #f56c6c">退出登录</span>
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
          <el-button :icon="MoreFilled" size="small" circle />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleCloseOthers">
                <el-icon><Close /></el-icon>
                关闭其他
              </el-dropdown-item>
              <el-dropdown-item @click="handleCloseRight">
                <el-icon><DArrowRight /></el-icon>
                关闭右侧
              </el-dropdown-item>
              <el-dropdown-item divided @click="handleCloseAll">
                <el-icon><CircleClose /></el-icon>
                关闭所有
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <!-- 主内容区 -->
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  HomeFilled, FolderOpened, DocumentCopy, Briefcase, CircleCheck, Bell,
  Setting, OfficeBuilding, User, UserFilled, PriceTag, View, List,
  Connection, FolderChecked, DArrowLeft, DArrowRight, Search, ArrowDown,
  SwitchButton, Close, MoreFilled, CircleClose
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { useTabsStore } from '@/stores/tabs'
import type { Tab } from '@/stores/tabs'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const tabsStore = useTabsStore()

const isCollapsed = ref(false)

const displayName = computed(() => {
  return authStore.user?.realName || authStore.user?.username || '用户'
})

const userRole = computed(() => {
  const roles = authStore.user?.roleCodes || []
  if (roles.includes('SUPER_ADMIN')) return '系统管理员'
  if (roles.includes('DEPT_MANAGER')) return '部门经理'
  if (roles.includes('FOLDER_ADMIN')) return '文件夹管理员'
  return '普通员工'
})

const currentPageTitle = computed(() => {
  return (route.meta.title as string) || '页面'
})

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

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

// 关闭其他标签
const handleCloseOthers = () => {
  if (tabsStore.activeTabKey) {
    const activeTab = tabsStore.tabs.find(t => t.key === tabsStore.activeTabKey)
    if (activeTab) {
      tabsStore.closeOtherTabs(activeTab.key)
    }
  }
}

// 关闭右侧标签
const handleCloseRight = () => {
  if (tabsStore.activeTabKey) {
    tabsStore.closeRightTabs(tabsStore.activeTabKey)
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
  } else if (command === 'settings') {
    ElMessage.info('功能开发中...')
  }
}

const handleNotificationClick = () => {
  router.push('/notifications')
}

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出系统吗？', '退出确认', {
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
</script>

<style scoped>
.layout-container {
  height: 100vh;
  background: #f0f2f5;
}

/* ==================== 侧边栏样式 ==================== */
.aside-menu {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(249, 250, 251, 0.98) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 2px 0 24px rgba(0, 0, 0, 0.06), 0 0 1px rgba(0, 0, 0, 0.04);
  border-right: 1px solid rgba(229, 231, 235, 0.5);
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.aside-menu::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 200px;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.03) 100%);
  opacity: 0.6;
  pointer-events: none;
  z-index: 0;
}

.aside-header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(229, 231, 235, 0.6);
  gap: 12px;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

.logo-icon {
  color: #3b82f6;
  filter: drop-shadow(0 2px 8px rgba(59, 130, 246, 0.25));
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  animation: logoFloat 3s ease-in-out infinite;
}

@keyframes logoFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-3px); }
}

.system-title {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 2px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  position: relative;
}

.system-title::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent 0%, #3b82f6 50%, transparent 100%);
  opacity: 0.4;
}

.menu-scrollbar {
  flex: 1;
  overflow-y: auto;
  position: relative;
  z-index: 1;
}

.menu-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.menu-scrollbar::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.02);
}

.menu-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(59, 130, 246, 0.2);
  border-radius: 3px;
  transition: all 0.3s;
}

.menu-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(59, 130, 246, 0.35);
}

.main-menu {
  border-right: none;
  background: transparent;
  padding: 12px 12px;
}

.menu-section {
  margin-bottom: 24px;
}

.section-title {
  padding: 12px 16px 8px;
  font-size: 11px;
  color: #6b7280;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-bottom: 4px;
  position: relative;
  opacity: 0.8;
}

.section-title::before {
  content: '';
  position: absolute;
  left: 16px;
  bottom: 0;
  width: 24px;
  height: 2px;
  background: linear-gradient(90deg, #3b82f6 0%, transparent 100%);
  opacity: 0.4;
}

.main-menu :deep(.el-menu-item),
.main-menu :deep(.el-sub-menu__title) {
  height: 44px;
  line-height: 44px;
  margin: 2px 0;
  border-radius: 10px;
  color: #374151;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.main-menu :deep(.el-menu-item::before),
.main-menu :deep(.el-sub-menu__title::before) {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 3px;
  height: 100%;
  background: linear-gradient(180deg, #3b82f6 0%, #2563eb 100%);
  opacity: 0;
  transition: opacity 0.25s;
}

.main-menu :deep(.el-menu-item:hover),
.main-menu :deep(.el-sub-menu__title:hover) {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(147, 51, 234, 0.05) 100%) !important;
  color: #1f2937;
  transform: translateX(2px);
}

.main-menu :deep(.el-menu-item:hover::before),
.main-menu :deep(.el-sub-menu__title:hover::before) {
  opacity: 1;
}

.main-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.12) 0%, rgba(37, 99, 235, 0.1) 100%) !important;
  color: #1e40af;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.main-menu :deep(.el-menu-item.is-active::before) {
  opacity: 1;
}

.main-menu :deep(.el-menu-item.is-active::after) {
  content: '';
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  background: #3b82f6;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(59, 130, 246, 0.6);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 8px rgba(59, 130, 246, 0.6);
  }
  50% {
    opacity: 0.6;
    box-shadow: 0 0 12px rgba(59, 130, 246, 0.8);
  }
}

.main-menu :deep(.el-sub-menu.is-opened > .el-sub-menu__title) {
  background: rgba(59, 130, 246, 0.06);
  color: #1f2937;
}

.main-menu :deep(.el-menu-item .el-icon),
.main-menu :deep(.el-sub-menu__title .el-icon) {
  font-size: 18px;
  margin-right: 12px;
  color: #6b7280;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.main-menu :deep(.el-menu-item:hover .el-icon),
.main-menu :deep(.el-sub-menu__title:hover .el-icon) {
  color: #3b82f6;
  transform: scale(1.1) rotate(5deg);
}

.main-menu :deep(.el-menu-item.is-active .el-icon) {
  color: #3b82f6;
  filter: drop-shadow(0 2px 4px rgba(59, 130, 246, 0.3));
}

.main-menu :deep(.el-sub-menu .el-menu-item) {
  padding-left: 48px !important;
  min-width: unset;
  background: rgba(249, 250, 251, 0.5);
  margin: 1px 0;
  border-radius: 8px;
}

.main-menu :deep(.el-sub-menu .el-menu-item:hover) {
  background: rgba(59, 130, 246, 0.08) !important;
}

.main-menu :deep(.el-sub-menu .el-menu-item.is-active) {
  background: rgba(59, 130, 246, 0.12) !important;
  color: #1e40af;
  font-weight: 500;
}

.collapse-trigger {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid rgba(229, 231, 235, 0.6);
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(8px);
  color: #6b7280;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

.collapse-trigger:hover {
  background: rgba(59, 130, 246, 0.08);
  color: #3b82f6;
}

.collapse-trigger:active {
  transform: scale(0.95);
}

.collapse-trigger .el-icon {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.collapse-trigger:hover .el-icon {
  transform: translateX(3px);
}

/* ==================== 主容器样式 ==================== */
.main-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.header-section {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.header-left {
  flex: 1;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-button {
  color: #6b7280;
  border: none;
  background: transparent;
}

.icon-button:hover {
  color: #3b82f6;
  background: #f3f4f6;
}

.notification-badge {
  line-height: 1;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s;
}

.user-profile:hover {
  background: #f3f4f6;
}

.user-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  font-size: 16px;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.3;
}

.username {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

.user-role {
  font-size: 12px;
  color: #9ca3af;
}

.dropdown-icon {
  color: #9ca3af;
  font-size: 14px;
  transition: transform 0.3s;
}

/* ==================== 标签页样式 ==================== */
.tabs-bar {
  display: flex;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 16px;
  gap: 12px;
  height: 44px;
  flex-shrink: 0;
}

.tabs-container {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  overflow-y: hidden;
}

.tabs-container::-webkit-scrollbar {
  height: 4px;
}

.tabs-container::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 2px;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  max-width: 180px;
  user-select: none;
}

.tab-item:hover {
  background: #eff6ff;
  border-color: #bfdbfe;
}

.tab-item.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: #fff;
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.25);
}

.tab-title {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 450;
}

.tab-item.active .tab-title {
  color: #fff;
  font-weight: 500;
}

.tab-close {
  font-size: 12px;
  padding: 2px;
  border-radius: 4px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.tab-close:hover {
  background: rgba(0, 0, 0, 0.08);
}

.tab-item.active .tab-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.tabs-actions {
  flex-shrink: 0;
}

/* ==================== 主内容区样式 ==================== */
.main-content {
  flex: 1;
  background: #f9fafb;
  padding: 20px;
  overflow-y: auto;
}

/* ==================== 动画效果 ==================== */
.logo-fade-enter-active,
.logo-fade-leave-active,
.title-fade-enter-active,
.title-fade-leave-active {
  transition: all 0.3s;
}

.logo-fade-enter-from,
.logo-fade-leave-to,
.title-fade-enter-from,
.title-fade-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(10px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>
