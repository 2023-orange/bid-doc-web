<template>
  <el-container class="layout-container">
    <!-- 背景装饰层 -->
    <div class="starry-background">
      <!-- 光晕 -->
      <div class="halo-1"></div>
      <div class="halo-2"></div>

      <!-- 流星 -->
      <div class="shooting-star direction-1"></div>
      <div class="shooting-star direction-2"></div>
      <div class="shooting-star direction-3"></div>

      <!-- 背景星空 -->
      <div id="stars-background" class="stars-layer"></div>
    </div>

    <!-- 叠加层星空 -->
    <div class="star-overlay">
      <div id="stars-overlay" class="stars-layer"></div>
    </div>

    <!-- 优化后的侧边栏 -->
    <el-aside :width="isCollapsed ? '72px' : '280px'" class="aside-menu">
      <!-- Logo区域 -->
      <div class="aside-header">
        <div class="logo-icon-wrapper">
          <el-icon :size="22" class="logo-icon">
            <FolderChecked />
          </el-icon>
        </div>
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
import { computed, ref, watch, onMounted } from 'vue'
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

// 生成星空
const createStars = (containerId: string, count: number) => {
  const container = document.getElementById(containerId)
  if (!container) return

  const sizes = ['small', 'medium', 'large']
  const colors = [
    'rgba(255, 255, 255, 0.8)',
    'rgba(147, 197, 253, 0.7)',
    'rgba(196, 181, 253, 0.7)'
  ]

  for (let i = 0; i < count; i++) {
    const star = document.createElement('div')
    star.className = `star ${sizes[Math.floor(Math.random() * sizes.length)]}`

    // 随机位置
    star.style.top = `${Math.random() * 100}%`
    star.style.left = `${Math.random() * 100}%`

    // 随机颜色
    star.style.background = colors[Math.floor(Math.random() * colors.length)]

    // 随机闪烁周期 (3-8秒)
    const duration = 3 + Math.random() * 5
    star.style.animationDuration = `${duration}s`

    // 随机延迟 (0-5秒)
    star.style.animationDelay = `${Math.random() * 5}s`

    container.appendChild(star)
  }
}

onMounted(() => {
  // 背景层 50 颗星
  createStars('stars-background', 50)
  // 叠加层 30 颗星
  createStars('stars-overlay', 30)
})
</script>

<style scoped>
/* ==================== 全局背景 ==================== */
.layout-container {
  height: 100vh;
  background: linear-gradient(135deg, #2d3561 0%, #1f2544 50%, #0f0f1e 100%);
  position: relative;
  overflow: hidden;
}

/* 星空背景层 */
.starry-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.stars-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* 星点样式 */
.stars-layer :deep(.star) {
  position: absolute;
  background: white;
  border-radius: 50%;
  animation: star-twinkle ease-in-out infinite;
  pointer-events: none;
}

.stars-layer :deep(.star.small) { width: 1px; height: 1px; }
.stars-layer :deep(.star.medium) { width: 2px; height: 2px; }
.stars-layer :deep(.star.large) { width: 3px; height: 3px; }

@keyframes star-twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

/* 叠加层星空 */
.star-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 15;
}

/* 光晕效果 */
.halo-1 {
  position: absolute;
  width: 700px;
  height: 700px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%);
  top: 25%;
  right: 10%;
  border-radius: 50%;
  animation: pulse-halo-1 20s ease-in-out infinite;
  pointer-events: none;
  z-index: 1;
}

.halo-2 {
  position: absolute;
  width: 550px;
  height: 550px;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%);
  bottom: 15%;
  left: 15%;
  border-radius: 50%;
  animation: pulse-halo-2 16s ease-in-out infinite;
  pointer-events: none;
  z-index: 1;
}

@keyframes pulse-halo-1 {
  0%, 100% {
    transform: scale(1);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
}

@keyframes pulse-halo-2 {
  0%, 100% {
    transform: scale(1);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.15);
    opacity: 0.75;
  }
}

/* 流星效果 */
.shooting-star {
  position: absolute;
  width: 2px;
  height: 80px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 2;
}

/* 右上到左下 (45°) */
.shooting-star.direction-1 {
  top: 5%;
  right: 15%;
  background: linear-gradient(
    to bottom,
    rgba(147, 197, 253, 0),
    rgba(147, 197, 253, 0.95),
    rgba(147, 197, 253, 0)
  );
  box-shadow: 0 0 15px rgba(147, 197, 253, 0.8);
  animation: shooting-1 12s linear infinite;
}

@keyframes shooting-1 {
  0% {
    transform: translateX(0) translateY(0) rotate(45deg);
    opacity: 0;
  }
  5% { opacity: 1; }
  50% { opacity: 1; }
  100% {
    transform: translateX(-800px) translateY(400px) rotate(45deg);
    opacity: 0;
  }
}

/* 左上到右下 (-45°) */
.shooting-star.direction-2 {
  top: 20%;
  left: 10%;
  background: linear-gradient(
    to bottom,
    rgba(196, 181, 253, 0),
    rgba(196, 181, 253, 0.9),
    rgba(196, 181, 253, 0)
  );
  box-shadow: 0 0 12px rgba(196, 181, 253, 0.7);
  animation: shooting-2 14s linear infinite;
}

@keyframes shooting-2 {
  0% {
    transform: translateX(0) translateY(0) rotate(-45deg);
    opacity: 0;
  }
  8% { opacity: 1; }
  55% { opacity: 1; }
  100% {
    transform: translateX(800px) translateY(400px) rotate(-45deg);
    opacity: 0;
  }
}

/* 右到左 (30°) */
.shooting-star.direction-3 {
  top: 40%;
  right: 25%;
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0),
    rgba(255, 255, 255, 0.85),
    rgba(255, 255, 255, 0)
  );
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.6);
  animation: shooting-3 16s linear infinite;
}

@keyframes shooting-3 {
  0% {
    transform: translateX(0) translateY(0) rotate(30deg);
    opacity: 0;
  }
  10% { opacity: 1; }
  60% { opacity: 1; }
  100% {
    transform: translateX(-900px) translateY(300px) rotate(30deg);
    opacity: 0;
  }
}

/* ==================== 侧边栏样式 ==================== */
.aside-menu {
  background: rgba(31, 37, 68, 0.48);
  backdrop-filter: blur(48px) saturate(180%);
  -webkit-backdrop-filter: blur(48px) saturate(180%);
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 4px 0 50px rgba(0, 0, 0, 0.5), inset 1px 0 0 rgba(99, 102, 241, 0.2);
  border-right: 1px solid rgba(99, 102, 241, 0.25);
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 10;
}

.aside-menu::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 220px;
  background: linear-gradient(180deg, rgba(99, 102, 241, 0.15) 0%, transparent 100%);
  pointer-events: none;
  border-radius: 0 0 85% 0;
  z-index: 0;
}

.aside-header {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  gap: 14px;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

.logo-icon-wrapper {
  width: 44px;
  height: 44px;
  background: rgba(99, 102, 241, 0.25);
  backdrop-filter: blur(14px);
  border: 2px solid rgba(99, 102, 241, 0.45);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3), inset 0 1px 0 rgba(99, 102, 241, 0.35);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  animation: logo-breathe 6s ease-in-out infinite;
}

@keyframes logo-breathe {
  0%, 100% {
    box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3), inset 0 1px 0 rgba(99, 102, 241, 0.35);
  }
  50% {
    box-shadow: 0 10px 30px rgba(99, 102, 241, 0.5), inset 0 1px 0 rgba(99, 102, 241, 0.5);
  }
}

.logo-icon-wrapper:hover {
  transform: rotate(-6deg) scale(1.1);
  box-shadow: 0 12px 35px rgba(99, 102, 241, 0.5);
  background: rgba(99, 102, 241, 0.35);
}

.logo-icon {
  color: #818cf8;
  filter: drop-shadow(0 2px 6px rgba(129, 140, 248, 0.4));
}

.system-title {
  font-size: 20px;
  font-weight: 700;
  color: #e0e7ff;
  white-space: nowrap;
  text-shadow: 0 2px 12px rgba(99, 102, 241, 0.4);
  letter-spacing: 0.5px;
}

.menu-scrollbar {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  margin: 0 -7px;
  padding: 5px 23px;
  position: relative;
  z-index: 1;
}

.menu-scrollbar::-webkit-scrollbar {
  width: 5px;
}

.menu-scrollbar::-webkit-scrollbar-track {
  background: rgba(99, 102, 241, 0.05);
  border-radius: 3px;
}

.menu-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.3);
  border-radius: 3px;
}

.menu-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(99, 102, 241, 0.5);
}

.main-menu {
  border-right: none;
  background: transparent;
}

.menu-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 11px;
  color: rgba(224, 231, 255, 0.5);
  font-weight: 600;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  padding: 14px 16px 8px;
  white-space: nowrap;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.aside-menu.collapsed .section-title {
  opacity: 0;
  height: 0;
  padding: 0;
  margin: 0;
  overflow: hidden;
}

.main-menu :deep(.el-menu-item),
.main-menu :deep(.el-sub-menu__title) {
  height: 44px;
  line-height: 44px;
  margin: 4px 0;
  border-radius: 16px;
  color: rgba(224, 231, 255, 0.75);
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  background: transparent;
  border: 1.5px solid transparent;
}

.main-menu :deep(.el-menu-item::before),
.main-menu :deep(.el-sub-menu__title::before) {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 16px;
  background: rgba(99, 102, 241, 0.08);
  opacity: 0;
  transition: opacity 0.35s;
}

.main-menu :deep(.el-menu-item:hover),
.main-menu :deep(.el-sub-menu__title:hover) {
  transform: translateX(4px) scale(1.02);
  border-color: rgba(99, 102, 241, 0.35);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.25);
  color: rgba(224, 231, 255, 0.95);
  background: transparent !important;
}

.main-menu :deep(.el-menu-item:hover::before),
.main-menu :deep(.el-sub-menu__title:hover::before) {
  opacity: 1;
}

.main-menu :deep(.el-menu-item.is-active) {
  background: rgba(99, 102, 241, 0.22) !important;
  backdrop-filter: blur(25px);
  border-color: rgba(99, 102, 241, 0.55);
  color: #e0e7ff;
  font-weight: 600;
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(99, 102, 241, 0.45);
}

.main-menu :deep(.el-menu-item.is-active::after) {
  content: '';
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  background: #818cf8;
  border-radius: 50%;
  animation: pulse-glow-indigo 2.5s ease-in-out infinite;
}

@keyframes pulse-glow-indigo {
  0%, 100% {
    opacity: 1;
    transform: translateY(-50%) scale(1);
    box-shadow: 0 0 18px rgba(129, 140, 248, 1);
  }
  50% {
    opacity: 0.75;
    transform: translateY(-50%) scale(1.4);
    box-shadow: 0 0 26px rgba(129, 140, 248, 1);
  }
}

.main-menu :deep(.el-sub-menu.is-opened > .el-sub-menu__title) {
  background: rgba(99, 102, 241, 0.12);
  color: #e0e7ff;
}

.main-menu :deep(.el-menu-item .el-icon),
.main-menu :deep(.el-sub-menu__title .el-icon) {
  font-size: 18px;
  width: 22px;
  color: rgba(224, 231, 255, 0.6);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  filter: drop-shadow(0 2px 6px rgba(99, 102, 241, 0.3));
}

.main-menu :deep(.el-menu-item:hover .el-icon),
.main-menu :deep(.el-sub-menu__title:hover .el-icon) {
  transform: scale(1.2) rotate(-8deg);
  color: #818cf8;
  filter: drop-shadow(0 4px 10px rgba(99, 102, 241, 0.5));
}

.main-menu :deep(.el-menu-item.is-active .el-icon) {
  color: #818cf8;
  filter: drop-shadow(0 3px 8px rgba(129, 140, 248, 0.6));
  animation: icon-bounce 0.7s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes icon-bounce {
  0%, 100% { transform: scale(1) rotate(0deg); }
  25% { transform: scale(1.25) rotate(-5deg); }
  50% { transform: scale(1.15) rotate(3deg); }
  75% { transform: scale(1.2) rotate(-2deg); }
}

.main-menu :deep(.el-sub-menu .el-menu-item) {
  padding-left: 48px !important;
  min-width: unset;
  background: rgba(31, 37, 68, 0.3);
  margin: 1px 0;
  border-radius: 12px;
  height: 40px;
  line-height: 40px;
}

.main-menu :deep(.el-sub-menu .el-menu-item:hover) {
  background: rgba(99, 102, 241, 0.15) !important;
}

.main-menu :deep(.el-sub-menu .el-menu-item.is-active) {
  background: rgba(99, 102, 241, 0.25) !important;
  color: #e0e7ff;
  font-weight: 500;
}

.collapse-trigger {
  position: absolute;
  right: -16px;
  top: 100px;
  width: 32px;
  height: 32px;
  background: rgba(99, 102, 241, 0.25);
  backdrop-filter: blur(20px);
  border: 2px solid rgba(99, 102, 241, 0.45);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(99, 102, 241, 0.35);
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 20;
  color: #818cf8;
}

.collapse-trigger:hover {
  background: rgba(99, 102, 241, 0.4);
  transform: scale(1.2) rotate(90deg);
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.55);
}

.collapse-trigger .el-icon {
  font-size: 13px;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
}

.aside-menu.collapsed .collapse-trigger .el-icon {
  transform: rotate(180deg);
}

/* ==================== 主容器样式 ==================== */
.main-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  position: relative;
  z-index: 5;
}

.header-section {
  background: rgba(31, 37, 68, 0.55);
  backdrop-filter: blur(25px);
  border-bottom: 1px solid rgba(99, 102, 241, 0.25);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
  flex-shrink: 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 5;
}

.header-left {
  flex: 1;
}

.header-left :deep(.el-breadcrumb__inner),
.header-left :deep(.el-breadcrumb__separator) {
  color: rgba(224, 231, 255, 0.8);
}

.header-left :deep(.el-breadcrumb__inner):hover {
  color: #818cf8;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-button {
  color: rgba(224, 231, 255, 0.7);
  border: none;
  background: rgba(99, 102, 241, 0.15);
  backdrop-filter: blur(10px);
  transition: all 0.3s;
}

.icon-button:hover {
  color: #818cf8;
  background: rgba(99, 102, 241, 0.25);
  transform: scale(1.1);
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
  background: rgba(99, 102, 241, 0.1);
}

.user-profile:hover {
  background: rgba(99, 102, 241, 0.2);
}

.user-avatar {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  font-size: 16px;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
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
  color: #e0e7ff;
}

.user-role {
  font-size: 12px;
  color: rgba(224, 231, 255, 0.6);
}

.dropdown-icon {
  color: rgba(224, 231, 255, 0.6);
  font-size: 14px;
  transition: transform 0.3s;
}

/* ==================== 标签页样式 ==================== */
.tabs-bar {
  display: flex;
  align-items: center;
  background: rgba(31, 37, 68, 0.5);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(99, 102, 241, 0.2);
  padding: 0 16px;
  gap: 12px;
  height: 44px;
  flex-shrink: 0;
  position: relative;
  z-index: 5;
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
  background: rgba(99, 102, 241, 0.3);
  border-radius: 2px;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: rgba(99, 102, 241, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  max-width: 180px;
  user-select: none;
  color: rgba(224, 231, 255, 0.8);
}

.tab-item:hover {
  background: rgba(99, 102, 241, 0.2);
  border-color: rgba(99, 102, 241, 0.4);
  color: #e0e7ff;
}

.tab-item.active {
  background: rgba(99, 102, 241, 0.3);
  border-color: rgba(99, 102, 241, 0.5);
  color: #e0e7ff;
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.4);
}

.tab-title {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 450;
}

.tab-item.active .tab-title {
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
  background: rgba(224, 231, 255, 0.15);
}

.tab-item.active .tab-close:hover {
  background: rgba(224, 231, 255, 0.2);
}

.tabs-actions {
  flex-shrink: 0;
}

.tabs-actions :deep(.el-button) {
  background: rgba(99, 102, 241, 0.15);
  border-color: rgba(99, 102, 241, 0.3);
  color: rgba(224, 231, 255, 0.8);
}

.tabs-actions :deep(.el-button:hover) {
  background: rgba(99, 102, 241, 0.25);
  border-color: rgba(99, 102, 241, 0.4);
}

/* ==================== 主内容区样式 ==================== */
.main-content {
  flex: 1;
  background: rgba(15, 15, 30, 0.3);
  padding: 20px;
  overflow-y: auto;
  position: relative;
  z-index: 5;
}

.main-content::-webkit-scrollbar {
  width: 8px;
}

.main-content::-webkit-scrollbar-track {
  background: rgba(99, 102, 241, 0.05);
}

.main-content::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.25);
  border-radius: 4px;
}

.main-content::-webkit-scrollbar-thumb:hover {
  background: rgba(99, 102, 241, 0.4);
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
