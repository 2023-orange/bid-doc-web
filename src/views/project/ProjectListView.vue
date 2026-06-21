<template>
  <div class="page-container">
    <div class="page-header">
      <h2>项目管理</h2>
      <div class="header-actions">
        <el-button v-if="canCreate" type="primary" :icon="Plus" @click="handleCreate">
          新增项目
        </el-button>
      </div>
    </div>

    <div class="toolbar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索项目名称或编号"
        clearable
        style="width: 300px"
        :prefix-icon="Search"
        @input="handleSearch"
      />
      <el-button :icon="Refresh" @click="fetchData">刷新</el-button>
    </div>

    <el-table v-loading="loading" :data="tableData" stripe border>
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="code" label="项目编号" min-width="120" />
      <el-table-column prop="name" label="项目名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="deptName" label="所属部门" width="120" />
      <el-table-column prop="projectStatus" label="项目状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.projectStatus)">
            {{ getStatusLabel(row.projectStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="180" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="text" size="small" @click="handleView(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.size"
      :page-sizes="[10, 20, 50, 100]"
      :total="pagination.total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="fetchData"
      @current-change="fetchData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const searchKeyword = ref('')
const tableData = ref<any[]>([])
const pagination = ref({
  page: 1,
  size: 20,
  total: 0
})

const canCreate = computed(() => {
  return authStore.isSuperAdmin || authStore.isDeptManager
})

const fetchData = async () => {
  loading.value = true
  try {
    // TODO: 实现项目列表 API 调用
    ElMessage.info('项目列表接口待实现')
    tableData.value = []
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  fetchData()
}

const handleCreate = () => {
  ElMessage.info('新增项目功能待实现')
}

const handleView = (row: any) => {
  router.push(`/projects/${row.id}`)
}

const getStatusType = (status: string) => {
  const map: Record<string, any> = {
    NORMAL: 'success',
    PAUSED: 'warning',
    ARCHIVED: 'info',
    CANCELLED: 'danger',
    DELETED: 'danger'
  }
  return map[status] || ''
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    NORMAL: '正常',
    PAUSED: '暂停',
    ARCHIVED: '归档',
    CANCELLED: '取消',
    DELETED: '删除'
  }
  return map[status] || status
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.page-container {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.el-pagination {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>
