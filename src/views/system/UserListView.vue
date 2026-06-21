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
              v-model="searchKeyword"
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
          </div>
        </div>
      </template>

      <el-alert type="info" :closable="false" style="margin-bottom: 16px">
        <template #title>
          <span>注意：当前使用临时接口展示用户列表，完整的分页和管理功能需要后端实现 <code>GET /api/v1/users</code> 接口</span>
        </template>
      </el-alert>

      <el-table :data="filteredUsers" v-loading="loading" border stripe>
        <el-table-column type="index" label="序号" width="70" />
        <el-table-column prop="id" label="用户ID" width="180" show-overflow-tooltip />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="realName" label="真实姓名" min-width="120" />
        <el-table-column prop="deptName" label="部门" min-width="150" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status ? 'status-enabled' : 'status-disabled'">
              <span class="status-dot"></span>
              {{ row.status ? '启用' : '禁用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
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

      <div class="table-footer">
        <span class="total-text">共 {{ filteredUsers.length }} 条数据</span>
      </div>
    </el-card>

    <!-- 用户详情对话框 -->
    <el-dialog v-model="detailVisible" title="用户详情" width="600px">
      <el-descriptions v-if="currentUser" :column="2" border>
        <el-descriptions-item label="用户ID">{{ currentUser.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ currentUser.username }}</el-descriptions-item>
        <el-descriptions-item label="真实姓名">{{ currentUser.realName }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ currentUser.deptName }}</el-descriptions-item>
        <el-descriptions-item label="状态" :span="2">
          <el-tag :type="currentUser.status ? 'success' : 'info'">
            {{ currentUser.status ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search, User, View } from '@element-plus/icons-vue'
import { getUserOptionsApi, updateUserStatusApi } from '@/api/user'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const loading = ref(false)
const users = ref<any[]>([])
const searchKeyword = ref('')
const statusFilter = ref<boolean | undefined>(undefined)
const detailVisible = ref(false)
const currentUser = ref<any>(null)

const filteredUsers = computed(() => {
  let result = users.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(u =>
      u.username?.toLowerCase().includes(keyword) ||
      u.realName?.toLowerCase().includes(keyword)
    )
  }

  if (statusFilter.value !== undefined) {
    result = result.filter(u => u.status === statusFilter.value)
  }

  return result
})

const canToggleStatus = (row: any) => {
  return authStore.isSuperAdmin && row.id !== authStore.user?.id
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const result = await getUserOptionsApi({ size: 1000 })
    users.value = result
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // 客户端筛选，无需重新请求
}

const handleView = (row: any) => {
  currentUser.value = row
  detailVisible.value = true
}

const handleToggleStatus = async (row: any) => {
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

.table-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}

.total-text {
  color: var(--bd-color-text-secondary);
  font-size: 14px;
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
