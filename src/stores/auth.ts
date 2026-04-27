import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/user'
import type { RoleCode } from '@/types/role'
import { setToken as saveToken, removeToken, getToken } from '@/utils/token'
import { loginApi, logoutApi, getCurrentUserApi } from '@/api/auth'
import type { LoginReq } from '@/types/auth'
import { hasRole } from '@/utils/permission'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken())
  const user = ref<User | null>(null)
  const roleCodes = ref<RoleCode[]>([])

  // Getters
  const isLoggedIn = computed(() => !!token.value)
  const isSuperAdmin = computed(() => hasRole(roleCodes.value, 'SUPER_ADMIN'))
  const isDeptManager = computed(() => hasRole(roleCodes.value, 'DEPT_MANAGER'))

  // Actions
  const setAuth = (payload: { token: string; user: User; roleCodes: RoleCode[] }) => {
    token.value = payload.token
    user.value = payload.user
    roleCodes.value = payload.roleCodes
    saveToken(payload.token)
  }

  const clearAuth = () => {
    token.value = null
    user.value = null
    roleCodes.value = []
    removeToken()
  }

  const login = async (data: LoginReq) => {
    const res = await loginApi(data)
    setAuth(res)
    return res
  }

  const fetchCurrentUser = async () => {
    if (!token.value) return null
    try {
      const userInfo = await getCurrentUserApi()
      user.value = userInfo
      roleCodes.value = userInfo.roleCodes || []
      return userInfo
    } catch (error) {
      clearAuth()
      throw error
    }
  }

  const logout = async () => {
    try {
      await logoutApi()
    } finally {
      clearAuth()
    }
  }

  return {
    token,
    user,
    roleCodes,
    isLoggedIn,
    isSuperAdmin,
    isDeptManager,
    setAuth,
    clearAuth,
    login,
    fetchCurrentUser,
    logout
  }
})
