<template>
  <div class="project-page">
    <el-card shadow="never" class="project-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Briefcase /></el-icon>
            <span>项目管理</span>
          </div>
          <div class="page-actions">
            <el-input
              v-model="query.keyword"
              clearable
              placeholder="搜索项目名称或编号"
              class="search-input"
              @keyup.enter="handleSearch"
              @clear="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-button :icon="Filter" @click="filterVisible = true">筛选</el-button>
            <el-button :icon="Refresh" :loading="loading" @click="fetchProjects">刷新</el-button>
            <el-button v-if="canCreate" type="primary" :icon="Plus" @click="openDialog()">新建项目</el-button>
          </div>
        </div>
      </template>

      <el-table :data="projects" v-loading="loading" border stripe>
        <el-table-column type="index" label="序号" width="70" />
        <el-table-column prop="projectNo" label="项目编号" min-width="150" show-overflow-tooltip />
        <el-table-column prop="projectName" label="项目名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="tenderUnit" label="招标单位" min-width="180" show-overflow-tooltip />
        <el-table-column prop="projectType" label="项目类型" width="120" />
        <el-table-column prop="projectStage" label="项目阶段" width="120">
          <template #default="{ row }">
            <el-tag :type="getStageType(row.projectStage)" effect="plain">
              {{ getStageLabel(row.projectStage) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="projectStatus" label="项目状态" width="110">
          <template #default="{ row }">
            <span class="status-badge" :class="`status-${row.projectStatus?.toLowerCase()}`">
              <span class="status-dot"></span>
              {{ getStatusLabel(row.projectStatus) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="bidDeadline" label="投标截止" width="120">
          <template #default="{ row }">{{ formatDate(row.bidDeadline, 'date') }}</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="170">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="handleView(row)">查看</el-button>
            <el-button v-if="canEdit(row)" link type="primary" :icon="Edit" @click="openDialog(row)">编辑</el-button>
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
          @current-change="fetchProjects"
          @size-change="fetchProjects"
        />
      </div>
    </el-card>

    <!-- 筛选抽屉 -->
    <el-drawer v-model="filterVisible" title="筛选条件" size="400px">
      <el-form label-position="top">
        <el-form-item label="项目编号">
          <el-input v-model="filters.projectNo" clearable placeholder="输入项目编号" />
        </el-form-item>
        <el-form-item label="项目类型">
          <el-input v-model="filters.projectType" clearable placeholder="如：工程类、服务类" />
        </el-form-item>
        <el-form-item label="项目阶段">
          <el-select v-model="filters.projectStage" clearable placeholder="选择项目阶段" style="width: 100%">
            <el-option label="准备阶段" value="PREPARATION" />
            <el-option label="投标阶段" value="BIDDING" />
            <el-option label="执行阶段" value="EXECUTION" />
            <el-option label="验收阶段" value="ACCEPTANCE" />
            <el-option label="完成" value="COMPLETED" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目状态">
          <el-select v-model="filters.projectStatus" clearable placeholder="选择项目状态" style="width: 100%">
            <el-option label="正常" value="NORMAL" />
            <el-option label="暂停" value="PAUSED" />
            <el-option label="已归档" value="ARCHIVED" />
            <el-option label="已取消" value="CANCELLED" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期范围">
          <el-date-picker
            v-model="deadlineRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetFilters">重置</el-button>
        <el-button type="primary" @click="applyFilters">应用筛选</el-button>
      </template>
    </el-drawer>

    <!-- 新建/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogId ? '编辑项目' : '新建项目'" width="720px">
      <el-form :model="dialogForm" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目编号" required>
              <el-input v-model="dialogForm.projectNo" placeholder="如 BID-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目名称" required>
              <el-input v-model="dialogForm.projectName" placeholder="输入项目名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="招标单位" required>
          <el-input v-model="dialogForm.tenderUnit" placeholder="输入招标单位名称" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目类型">
              <el-input v-model="dialogForm.projectType" placeholder="如：工程类" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投标截止日期">
              <el-date-picker
                v-model="dialogForm.bidDeadline"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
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
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Briefcase, Edit, Filter, Plus, Refresh, Search, View } from '@element-plus/icons-vue'
import { getProjectsApi, createProjectApi, updateProjectApi } from '@/api/project'
import type { Project, ProjectQuery } from '@/types/project'
import { formatDate } from '@/utils/format'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const projects = ref<Project[]>([])
const total = ref(0)
const filterVisible = ref(false)
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const dialogId = ref('')
const deadlineRange = ref<[Date, Date] | null>(null)

const query = reactive<ProjectQuery>({
  page: 1,
  size: 20
})

const filters = reactive({
  projectNo: '',
  projectType: '',
  projectStage: '',
  projectStatus: ''
})

const dialogForm = reactive<{
  projectNo: string
  projectName: string
  tenderUnit: string
  projectType: string
  bidDeadline: string
}>({
  projectNo: '',
  projectName: '',
  tenderUnit: '',
  projectType: '',
  bidDeadline: ''
})

const canCreate = ref(authStore.isSuperAdmin || authStore.isDeptManager)

const canEdit = (row: Project) => {
  return authStore.isSuperAdmin || authStore.user?.deptId === row.ownerDeptId
}

const compact = <T extends Record<string, unknown>>(data: T): Partial<T> => {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  ) as Partial<T>
}

const fetchProjects = async () => {
  loading.value = true
  try {
    const result = await getProjectsApi(compact(query) as ProjectQuery)
    projects.value = result.list || result.records || []
    total.value = Number(result.total || 0)
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  query.page = 1
  fetchProjects()
}

const applyFilters = () => {
  Object.assign(query, compact(filters))
  if (deadlineRange.value) {
    query.deadlineFrom = deadlineRange.value[0].toISOString().split('T')[0]
    query.deadlineTo = deadlineRange.value[1].toISOString().split('T')[0]
  } else {
    delete query.deadlineFrom
    delete query.deadlineTo
  }
  query.page = 1
  filterVisible.value = false
  fetchProjects()
}

const resetFilters = () => {
  filters.projectNo = ''
  filters.projectType = ''
  filters.projectStage = ''
  filters.projectStatus = ''
  deadlineRange.value = null
  delete query.projectNo
  delete query.projectType
  delete query.projectStage
  delete query.projectStatus
  delete query.deadlineFrom
  delete query.deadlineTo
  query.page = 1
  filterVisible.value = false
  fetchProjects()
}

const resetDialogForm = () => {
  dialogForm.projectNo = ''
  dialogForm.projectName = ''
  dialogForm.tenderUnit = ''
  dialogForm.projectType = ''
  dialogForm.bidDeadline = ''
}

const openDialog = (row?: Project) => {
  resetDialogForm()
  dialogId.value = row?.id || ''
  if (row) {
    dialogForm.projectNo = row.projectNo || ''
    dialogForm.projectName = row.projectName
    dialogForm.tenderUnit = row.tenderUnit || ''
    dialogForm.projectType = row.projectType || ''
    dialogForm.bidDeadline = row.bidDeadline || ''
  }
  dialogVisible.value = true
}

const validateDialog = () => {
  return dialogForm.projectNo.trim() && dialogForm.projectName.trim() && dialogForm.tenderUnit.trim()
}

const submitDialog = async () => {
  if (!validateDialog()) {
    ElMessage.warning('请填写项目编号、项目名称和招标单位')
    return
  }
  dialogLoading.value = true
  try {
    const payload = compact(dialogForm)
    if (dialogId.value) {
      await updateProjectApi(dialogId.value, payload as any)
    } else {
      await createProjectApi(payload as any)
    }
    ElMessage.success('项目已保存')
    dialogVisible.value = false
    fetchProjects()
  } catch (error) {
    console.error(error)
  } finally {
    dialogLoading.value = false
  }
}

const handleView = (row: Project) => {
  router.push(`/projects/${row.id}`)
}

const getStageType = (stage: string) => {
  const map: Record<string, any> = {
    PREPARATION: '',
    BIDDING: 'warning',
    EXECUTION: 'primary',
    ACCEPTANCE: 'success',
    COMPLETED: 'info'
  }
  return map[stage] || ''
}

const getStageLabel = (stage: string) => {
  const map: Record<string, string> = {
    PREPARATION: '准备',
    BIDDING: '投标',
    EXECUTION: '执行',
    ACCEPTANCE: '验收',
    COMPLETED: '完成'
  }
  return map[stage] || stage
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    NORMAL: '正常',
    PAUSED: '暂停',
    ARCHIVED: '已归档',
    CANCELLED: '已取消'
  }
  return map[status] || status
}

onMounted(fetchProjects)
</script>

<style scoped>
.project-page {
  height: calc(100vh - 120px);
}

.project-card {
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
  width: 260px;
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

.status-normal {
  background: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.status-normal .status-dot {
  background: #52c41a;
}

.status-paused {
  background: rgba(250, 173, 20, 0.1);
  color: #faad14;
}

.status-paused .status-dot {
  background: #faad14;
}

.status-archived {
  background: rgba(0, 0, 0, 0.06);
  color: rgba(0, 0, 0, 0.45);
}

.status-archived .status-dot {
  background: rgba(0, 0, 0, 0.25);
}

.status-cancelled {
  background: rgba(255, 77, 79, 0.1);
  color: #ff4d4f;
}

.status-cancelled .status-dot {
  background: #ff4d4f;
}
</style>
