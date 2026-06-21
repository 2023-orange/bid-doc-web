<template>
  <div class="role-page">
    <el-card shadow="never" class="role-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Key /></el-icon>
            <span>角色管理</span>
          </div>
          <div class="page-actions">
            <el-button :icon="Refresh" :loading="loading" @click="fetchRoles">刷新</el-button>
          </div>
        </div>
      </template>

      <el-row :gutter="16">
        <el-col v-for="role in roles" :key="role.code" :xs="24" :sm="12" :md="12" :lg="6">
          <el-card shadow="hover" class="role-card-item">
            <div class="role-icon">
              <el-icon :size="32" :color="getRoleColor(role.code)">
                <component :is="getRoleIcon(role.code)" />
              </el-icon>
            </div>
            <h3 class="role-name">{{ role.name }}</h3>
            <p class="role-desc">{{ role.description }}</p>
            <div class="role-stats">
              <el-statistic title="用户数" :value="role.userCount" />
            </div>
            <div class="role-actions">
              <el-button type="primary" link :icon="View" @click="viewRoleUsers(role)">
                查看用户
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>

    <!-- 角色用户列表对话框 -->
    <el-dialog v-model="userDialogVisible" :title="`${currentRole?.name} - 用户列表`" width="800px">
      <el-table v-loading="userLoading" :data="roleUsers" border stripe>
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="realName" label="真实姓名" min-width="120" />
        <el-table-column prop="mobile" label="手机号" min-width="130" />
        <el-table-column prop="deptName" label="部门" min-width="150" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status ? 'status-enabled' : 'status-disabled'">
              <span class="status-dot"></span>
              {{ row.status ? '启用' : '禁用' }}
            </span>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="roleUsers.length === 0" class="empty-tip">
        暂无用户分配此角色
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Avatar, Key, Medal, Refresh, Setting, User, View } from '@element-plus/icons-vue'
import { getRolesApi, getRoleUsersApi } from '@/api/role'
import { getUsersApi } from '@/api/user'
import type { RoleInfo } from '@/types/role'
import type { User as UserType } from '@/types/user'

const loading = ref(false)
const roles = ref<RoleInfo[]>([])
const userDialogVisible = ref(false)
const userLoading = ref(false)
const currentRole = ref<RoleInfo | null>(null)
const roleUsers = ref<UserType[]>([])
const allUsers = ref<UserType[]>([])

const getRoleIcon = (code: string) => {
  const map: Record<string, any> = {
    SUPER_ADMIN: Setting,
    FOLDER_ADMIN: Medal,
    DEPT_MANAGER: User,
    EMPLOYEE: Avatar
  }
  return map[code] || User
}

const getRoleColor = (code: string) => {
  const map: Record<string, string> = {
    SUPER_ADMIN: '#f5222d',
    FOLDER_ADMIN: '#fa8c16',
    DEPT_MANAGER: '#1890ff',
    EMPLOYEE: '#52c41a'
  }
  return map[code] || '#1890ff'
}

const fetchRoles = async () => {
  loading.value = true
  try {
    roles.value = await getRolesApi()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const fetchAllUsers = async () => {
  try {
    const result = await getUsersApi({ page: 1, size: 1000 })
    allUsers.value = result.list || result.records || []
  } catch (error) {
    console.error(error)
  }
}

const viewRoleUsers = async (role: RoleInfo) => {
  currentRole.value = role
  userDialogVisible.value = true
  userLoading.value = true
  try {
    const userIds = await getRoleUsersApi(role.code)
    if (allUsers.value.length === 0) {
      await fetchAllUsers()
    }
    roleUsers.value = allUsers.value.filter(u => userIds.includes(u.id))
  } catch (error) {
    console.error(error)
    roleUsers.value = []
  } finally {
    userLoading.value = false
  }
}

onMounted(fetchRoles)
</script>

<style scoped>
.role-page {
  height: calc(100vh - 120px);
}

.role-card {
  height: 100%;
  border-radius: 8px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--bd-color-ink);
  font-size: 16px;
  font-weight: 800;
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.role-card-item {
  margin-bottom: 16px;
  text-align: center;
  transition: all 0.3s;
}

.role-card-item:hover {
  transform: translateY(-4px);
}

.role-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
}

.role-name {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--bd-color-ink);
}

.role-desc {
  margin: 0 0 16px;
  color: var(--bd-color-text-secondary);
  font-size: 13px;
  line-height: 1.6;
  min-height: 42px;
}

.role-stats {
  margin-bottom: 16px;
}

.role-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.empty-tip {
  padding: 40px;
  text-align: center;
  color: var(--bd-color-text-secondary);
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-enabled {
  background: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.status-enabled .status-dot {
  background: #52c41a;
}

.status-disabled {
  background: rgba(0, 0, 0, 0.06);
  color: rgba(0, 0, 0, 0.45);
}

.status-disabled .status-dot {
  background: rgba(0, 0, 0, 0.25);
}
</style>
