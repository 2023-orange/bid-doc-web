import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { hasAnyRole } from '@/utils/permission'
import type { RoleCode } from '@/types/role'

export function setupGuards(router: Router) {
  const whiteList = ['/login', '/register', '/403', '/404']

  router.beforeEach(async (to) => {
    const authStore = useAuthStore()
    const { isLoggedIn, user } = authStore

    // 1. 设置页面标题
    document.title = (to.meta.title as string) || '文档管理系统'

    // 2. 白名单直接放行
    if (whiteList.includes(to.path)) {
      if (to.path === '/login' && isLoggedIn) {
        return '/dashboard'
      }
      return true
    }

    // 3. 未登录跳转登录页
    if (!isLoggedIn) {
      return `/login?redirect=${encodeURIComponent(to.fullPath)}`
    }

    // 4. 已登录但没有用户信息（刷新页面情况），尝试恢复
    if (!user) {
      try {
        await authStore.fetchCurrentUser()
      } catch (error) {
        return `/login?redirect=${encodeURIComponent(to.fullPath)}`
      }
    }

    // 5. 权限校验
    const requiredRoles = to.meta.roles as RoleCode[]
    if (requiredRoles && requiredRoles.length > 0) {
      if (!hasAnyRole(authStore.roleCodes, requiredRoles)) {
        return '/403'
      }
    }

    // 6. 兜底放行
    return true
  })
}
