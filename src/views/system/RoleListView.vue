<template>
  <div class="role-page">
    <el-card shadow="never" class="role-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Key /></el-icon>
            <span>角色管理</span>
          </div>
        </div>
      </template>

      <el-alert type="info" :closable="false" style="margin-bottom: 16px">
        <template #title>
          <span>注意：当前展示系统预定义角色，完整的角色管理功能需要后端实现 <code>GET /api/v1/roles</code> 接口</span>
        </template>
      </el-alert>

      <el-row :gutter="16">
        <el-col v-for="role in roles" :key="role.code" :xs="24" :sm="12" :md="12" :lg="6">
          <el-card shadow="hover" class="role-card-item">
            <div class="role-icon">
              <el-icon :size="32" :color="role.color">
                <component :is="role.icon" />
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
        <el-table-column prop="id" label="用户ID" width="180" show-overflow-tooltip />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="realName" label="真实姓名" min-width="120" />
        <el-table-column prop="deptName" label="部门" min-width="150" show-overflow-tooltip />
      </el-table>
      <div v-if="roleUsers.length === 0" class="empty-tip">
        暂无用户分配此角色
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Avatar, Key, Medal, Setting, User, View } from '@element-plus/icons-vue'
import { getRoleUsersApi } from '@/api/role'
import { getUserOptionsApi } from '@/api/user'

interface RoleInfo {
  code: string
  name: string
  description: string
  color: string
  icon: any
  userCount: number
}

const roles = ref<RoleInfo[]>([
  {
    code: 'SUPER_ADMIN',
    name: '超级管理员',
    description: '拥有系统最高权限，可管理所有功能和数据',
    color: '#f5222d',
    icon: Setting,
    userCount: 0
  },
  {
    code: 'FOLDER_ADMIN',
    name: '文件夹管理员',
    description: '可被设置为特定文件夹的管理员，管理文件夹权限',
    color: '#fa8c16',
    icon: Medal,
    userCount: 0
  },
  {
    code: 'DEPT_MANAGER',
    name: '部门经理',
    description: '管理本部门的项目和人员，审批部门相关事务',
    color: '#1890ff',
    icon: User,
    userCount: 0
  },
  {
    code: 'EMPLOYEE',
    name: '普通员工',
    description: '系统基础角色，可访问基本功能和被授权的资源',
    color: '#52c41a',
    icon: Avatar,
    userCount: 0
  }
])

const userDialogVisible = ref(false)
const userLoading = ref(false)
const currentRole = ref<RoleInfo | null>(null)
const roleUsers = ref<any[]>([])
const allUsers = ref<any[]>([])

const fetchRoleUserCounts = async () => {
  try {
    // 获取所有用户
    const result = await getUserOptionsApi({ size: 1000 })
    allUsers.value = result

    // 统计每个角色的用户数量
    for (const role of roles.value) {
      try {
        const userIds = await getRoleUsersApi(role.code)
        role.userCount = userIds.length
      } catch (error) {
        role.userCount = 0
      }
    }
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
    roleUsers.value = allUsers.value.filter(u => userIds.includes(u.id))
  } catch (error) {
    console.error(error)
    roleUsers.value = []
  } finally {
    userLoading.value = false
  }
}

onMounted(fetchRoleUserCounts)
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
</style>
