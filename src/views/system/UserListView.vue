<template>
  <div class="user-page">
    <el-card shadow="never" class="user-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </div>
          <div class="page-actions">
            <el-input
              v-model="query.keyword"
              clearable
              placeholder="搜索用户名或姓名"
              class="search-input"
              @keyup.enter="handleSearch"
              @clear="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-select v-model="statusFilter" clearable placeholder="状态筛选" style="width: 120px" @change="handleSearch">
              <el-option label="启用" :value="true" />
              <el-option label="禁用" :value="false" />
            </el-select>
            <el-button :icon="Refresh" :loading="loading" @click="fetchUsers">刷新</el-button>
            <el-button v-if="canCreate" type="primary" :icon="Plus" @click="openDialog()">新建用户</el-button>
          </div>
        </div>
      </template>

      <el-table :data="users" v-loading="loading" border stripe>
        <el-table-column type="index" label="序号" width="70" />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="realName" label="真实姓名" min-width="120" />
        <el-table-column prop="mobile" label="手机号" min-width="130" />
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="deptName" label="部门" min-width="150" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status ? 'status-enabled' : 'status-disabled'">
              <span class="status-dot"></span>
              {{ row.status ? '启用' : '禁用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
            <el-button v-if="canEdit(row)" link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
            <el-button
              v-if="canToggleStatus(row)"
              link
              :type="row.status ? 'warning' : 'success'"
              @click="handleToggleStatus(row)"
            >
              {{ row.status ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-pagination">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchUsers"
          @size-change="fetchUsers"
        />
      </div>
    </el-card>

    <!-- 用户详情对话框 -->
    <el-dialog v-model="detailVisible" title="用户详情" width="600px">
      <el-descriptions v-if="currentUser" :column="2" border>
        <el-descriptions-item label="用户ID">{{ currentUser.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ currentUser.username }}</el-descriptions-item>
        <el-descriptions-item label="真实姓名">{{ currentUser.realName }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentUser.mobile }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentUser.email }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ currentUser.deptName }}</el-descriptions-item>
        <el-descriptions-item label="角色" :span="2">
          <el-tag v-for="code in currentUser.roleCodes" :key="code" style="margin-right: 4px">
            {{ getRoleName(code) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态" :span="2">
          <el-tag :type="currentUser.status ? 'success' : 'info'">
            {{ currentUser.status ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 新建/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogId ? '编辑用户' : '新建用户'" width="640px">
      <el-form :model="dialogForm" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="用户名" required>
              <el-input v-model="dialogForm.username" placeholder="输入用户名" :disabled="!!dialogId" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="真实姓名" required>
              <el-input v-model="dialogForm.realName" placeholder="输入真实姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="手机号" required>
              <el-input v-model="dialogForm.mobile" placeholder="输入手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" required>
              <el-input v-model="dialogForm.email" placeholder="输入邮箱" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="密码" :required="!dialogId">
          <el-input
            v-model="dialogForm.password"
            type="password"
            :placeholder="dialogId ? '留空表示不修改密码' : '输入密码'"
            show-password
          />
        </el-form-item>
        <el-form-item label="所属部门" required>
          <el-input v-model="dialogForm.deptId" placeholder="输入部门ID" />
        </el-form-item>
        <el-form-item label="角色分配" required>
          <el-checkbox-group v-model="dialogForm.roleCodes">
            <el-checkbox label="EMPLOYEE">普通员工</el-checkbox>
            <el-checkbox label="DEPT_MANAGER">部门经理</el-checkbox>
            <el-checkbox label="FOLDER_ADMIN">文件夹管理员</el-checkbox>
            <el-checkbox label="SUPER_ADMIN">超级管理员</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="dialogLoading" @click="submitDialog">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Plus, Refresh, Search, User, View } from '@element-plus/icons-vue'
import { getUsersApi, updateUserStatusApi, createUserApi, updateUserApi } from '@/api/user'
import type { User as UserType } from '@/types/user'
import { formatDate } from '@/utils/format'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const loading = ref(false)
const users = ref<UserType[]>([])
const total = ref(0)
const statusFilter = ref<boolean | undefined>(undefined)
const detailVisible = ref(false)
const currentUser = ref<UserType | null>(null)
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const dialogId = ref('')

const query = reactive({
  keyword: '',
  page: 1,
  size: 20
})

const dialogForm = reactive({
  username: '',
  password: '',
  realName: '',
  mobile: '',
  email: '',
  deptId: '',
  roleCodes: [] as string[]
})

const canCreate = ref(authStore.isSuperAdmin)
const canEdit = (_row: UserType) => authStore.isSuperAdmin
const canToggleStatus = (row: UserType) => authStore.isSuperAdmin && row.id !== authStore.user?.id

const getRoleName = (code: string) => {
  const map: Record<string, string> = {
    SUPER_ADMIN: '超级管理员',
    FOLDER_ADMIN: '文件夹管理员',
    DEPT_MANAGER: '部门经理',
    EMPLOYEE: '普通员工'
  }
  return map[code] || code
}

const compact = <T extends Record<string, unknown>>(data: T): Partial<T> => {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  ) as Partial<T>
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const params: any = { ...compact(query) }
    if (statusFilter.value !== undefined) {
      params.status = statusFilter.value
    }
    const result = await getUsersApi(params)
    users.value = result.list || result.records || []
    total.value = Number(result.total || 0)
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  query.page = 1
  fetchUsers()
}

const handleView = (row: UserType) => {
  currentUser.value = row
  detailVisible.value = true
}

const resetDialogForm = () => {
  dialogForm.username = ''
  dialogForm.password = ''
  dialogForm.realName = ''
  dialogForm.mobile = ''
  dialogForm.email = ''
  dialogForm.deptId = ''
  dialogForm.roleCodes = []
}

const openDialog = (row?: UserType) => {
  resetDialogForm()
  dialogId.value = row?.id || ''
  if (row) {
    dialogForm.username = row.username
    dialogForm.realName = row.realName
    dialogForm.mobile = row.mobile
    dialogForm.email = row.email
    dialogForm.deptId = row.deptId
    dialogForm.roleCodes = [...(row.roleCodes || [])]
  }
  dialogVisible.value = true
}

const validateDialog = () => {
  if (!dialogForm.username.trim() || !dialogForm.realName.trim() || !dialogForm.mobile.trim() ||
      !dialogForm.email.trim() || !dialogForm.deptId.trim() || dialogForm.roleCodes.length === 0) {
    return false
  }
  if (!dialogId.value && !dialogForm.password.trim()) {
    return false
  }
  return true
}

const submitDialog = async () => {
  if (!validateDialog()) {
    ElMessage.warning('请填写所有必填项')
    return
  }
  dialogLoading.value = true
  try {
    const payload = compact(dialogForm) as any
    if (dialogId.value) {
      await updateUserApi(dialogId.value, payload)
    } else {
      await createUserApi(payload)
    }
    ElMessage.success('用户已保存')
    dialogVisible.value = false
    fetchUsers()
  } catch (error) {
    console.error(error)
  } finally {
    dialogLoading.value = false
  }
}

const handleToggleStatus = async (row: UserType) => {
  const action = row.status ? '禁用' : '启用'
  try {
    await ElMessageBox.confirm(`确定${action}用户 "${row.realName || row.username}" 吗？`, `${action}确认`, {
      confirmButtonText: action,
      cancelButtonText: '取消',
      type: row.status ? 'warning' : 'info'
    })
    await updateUserStatusApi(row.id, { status: row.status ? 0 : 1 })
    ElMessage.success(`用户已${action}`)
    fetchUsers()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(fetchUsers)
</script>

<style scoped>
.user-page {
  height: calc(100vh - 120px);
}

.user-card {
  height: 100%;
  border-radius: 8px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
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
  flex-wrap: wrap;
}

.search-input {
  width: 220px;
}

.table-pagination {
  display: flex;
  justify-content: center;
  padding-top: 16px;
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
