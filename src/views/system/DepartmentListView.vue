<template>
  <div class="department-page">
    <el-card shadow="never" class="department-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon :size="22"><OfficeBuilding /></el-icon>
            <div class="page-title-text">
              <span class="page-title-main">部门管理</span>
              <span class="page-title-sub">Organization Management</span>
            </div>
          </div>
          <div class="page-actions">
            <el-button v-if="canCreateEditDelete" type="primary" :icon="Plus" @click="openCreateDialog()">
              新增部门
            </el-button>
            <el-button :icon="Refresh" :loading="loading" @click="fetchDepartments">刷新</el-button>
          </div>
        </div>
      </template>

      <div class="summary-strip">
        <div class="summary-item summary-item--total">
          <div class="summary-indicator"></div>
          <div class="summary-content">
            <div class="summary-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <el-icon :size="20"><OfficeBuilding /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">部门总数</span>
              <strong class="summary-value">{{ departmentStats.total }}</strong>
            </div>
          </div>
        </div>
        <div class="summary-item summary-item--enabled">
          <div class="summary-indicator"></div>
          <div class="summary-content">
            <div class="summary-icon" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">
              <el-icon :size="20"><CircleCheck /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">启用部门</span>
              <strong class="summary-value">{{ departmentStats.enabled }}</strong>
            </div>
          </div>
        </div>
        <div class="summary-item summary-item--level-one">
          <div class="summary-indicator"></div>
          <div class="summary-content">
            <div class="summary-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              <el-icon :size="20"><Grid /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">一级部门</span>
              <strong class="summary-value">{{ departmentStats.levelOne }}</strong>
            </div>
          </div>
        </div>
        <div class="summary-item summary-item--children">
          <div class="summary-indicator"></div>
          <div class="summary-content">
            <div class="summary-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
              <el-icon :size="20"><CollectionTag /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">下级部门</span>
              <strong class="summary-value">{{ departmentStats.children }}</strong>
            </div>
          </div>
        </div>
        <div class="summary-item summary-item--disabled">
          <div class="summary-indicator"></div>
          <div class="summary-content">
            <div class="summary-icon" style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);">
              <el-icon :size="20"><CircleClose /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">禁用部门</span>
              <strong class="summary-value">{{ departmentStats.disabled }}</strong>
            </div>
          </div>
        </div>
      </div>

      <el-table
        ref="tableRef"
        :data="departments"
        v-loading="loading"
        row-key="id"
        border
        stripe
        default-expand-all
        :row-class-name="getDepartmentRowClassName"
        :tree-props="treeProps"
        empty-text="暂无部门"
        class="department-table"
        @row-click="handleRowClick"
      >
        <el-table-column label="组织结构" min-width="400" fixed="left">
          <template #default="{ row }">
            <el-tooltip
              :content="getChildrenTooltip(row)"
              placement="top"
              :show-after="500"
            >
              <div class="dept-tree-cell" :class="`dept-tree-cell--level-${Math.min(row.level || 1, MAX_DEPARTMENT_LEVEL)}`">
                <span class="dept-node-icon">
                  <el-icon><OfficeBuilding /></el-icon>
                </span>
                <span class="dept-node-main">
                  <span class="dept-node-title">
                    <span class="dept-name">{{ row.name || '未命名部门' }}</span>
                    <el-tag :type="getLevelTagType(row.level)" size="small" effect="plain">
                      {{ getLevelLabel(row.level) }}
                    </el-tag>
                  </span>
                  <span v-if="row.parentName" class="dept-node-meta">
                    <span>上级：{{ row.parentName }}</span>
                  </span>
                </span>
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="人员" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="info" effect="plain" size="small" class="count-tag count-tag--member">
              <el-icon :size="14"><User /></el-icon>
              <span>{{ row.memberCount || 0 }}</span>
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="项目" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="warning" effect="plain" size="small" class="count-tag count-tag--project">
              <el-icon :size="14"><Folder /></el-icon>
              <span>{{ row.projectCount || 0 }}</span>
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="负责人" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="manager-cell" :class="{ 'manager-cell--unset': !row.managerUserId }">
              <span>{{ getManagerName(row.managerUserId) }}</span>
              <el-tag v-if="row.managerUserId && isManagerLoading(row.managerUserId)" type="info" size="small" effect="plain">
                同步中
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="86" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="76" align="center" />
        <el-table-column label="创建时间" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="备注" min-width="170" show-overflow-tooltip>
          <template #default="{ row }">{{ row.remark || '无' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right" align="center">
          <template #default="{ row }">
            <div class="row-actions">
              <el-button link type="primary" :icon="View" @click.stop="openDetail(row)">查看</el-button>
              <el-button
                v-if="canCreateEditDelete"
                link
                type="primary"
                :icon="Edit"
                @click.stop="openEditDialog(row)"
              >
                编辑
              </el-button>
              <el-button
                v-if="canToggleStatus"
                link
                :type="row.status === 1 ? 'warning' : 'success'"
                :icon="SwitchButton"
                @click.stop="openStatusDialog(row)"
              >
                {{ row.status === 1 ? '禁用' : '启用' }}
              </el-button>
              <el-button
                v-if="canCreateEditDelete"
                link
                type="danger"
                :icon="Delete"
                @click.stop="handleDelete(row)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="saveDialog.visible"
      :title="saveDialog.mode === 'create' ? '新增部门' : '编辑部门'"
      width="620px"
      :close-on-click-modal="false"
      @closed="handleSaveDialogClosed"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入部门名称" maxlength="40" show-word-limit />
        </el-form-item>
        <el-form-item label="父级部门" prop="parentId">
          <el-tree-select
            v-model="parentSelectValue"
            :data="parentOptions"
            :props="treeSelectProps"
            check-strictly
            default-expand-all
            filterable
            placeholder="请选择父级部门"
            style="width: 100%"
            @change="handleParentChange"
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number v-model="form.sortOrder" :min="0" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status" :disabled="saveDialog.mode === 'edit'">
                <el-radio-button :label="1">启用</el-radio-button>
                <el-radio-button :label="0">禁用</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="负责人" prop="managerUserId">
          <el-select
            v-model="form.managerUserId"
            filterable
            remote
            clearable
            remote-show-suffix
            :remote-method="searchManagerUsersDebounced"
            :loading="managerSearch.loading"
            placeholder="搜索姓名或用户名"
            style="width: 100%"
            @visible-change="handleManagerSelectVisibleChange"
            @change="handleManagerChange"
          >
            <el-option
              v-for="user in managerUserOptions"
              :key="user.id"
              :label="formatManagerOptionLabel(user)"
              :value="user.id"
            >
              <div class="manager-option">
                <span class="manager-option__name">{{ user.realName || user.username || '未命名用户' }}</span>
                <span class="manager-option__meta">
                  {{ user.username || '无账号' }} · {{ user.deptName || '未设置部门' }}
                </span>
              </div>
            </el-option>
            <template #empty>
              <div class="manager-empty">输入姓名或用户名搜索启用用户</div>
            </template>
          </el-select>
          <div class="form-tip">
            当前选择：{{ getSelectedManagerOptionLabel() }}；保存时仅提交负责人用户 ID。
          </div>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="备注信息" maxlength="200" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button :disabled="saveDialog.loading" @click="saveDialog.visible = false">取消</el-button>
          <el-button type="primary" :loading="saveDialog.loading" @click="handleSave">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      v-model="statusDialog.visible"
      :title="statusDialog.target?.status === 1 ? '禁用部门' : '启用部门'"
      width="560px"
      :close-on-click-modal="false"
      @closed="handleStatusDialogClosed"
    >
      <div v-if="statusDialog.target" class="status-content">
        <p class="confirm-title">
          确定要{{ statusDialog.target.status === 1 ? '禁用' : '启用' }}「{{ statusDialog.target.name }}」吗？
        </p>
        <p v-if="statusDialog.target.status === 1" class="confirm-desc">
          禁用后该部门不应再作为新用户、项目、资料等归属部门选择，历史数据保留。
        </p>
        <template v-if="shouldChooseCascadeDepartments">
          <el-divider />
          <div class="cascade-header">
            <span>连带禁用子部门</span>
            <el-text type="info" size="small">默认不勾选，空选择表示只禁用当前部门</el-text>
          </div>
          <el-tree
            ref="cascadeTreeRef"
            :data="statusDialog.children"
            node-key="id"
            show-checkbox
            default-expand-all
            :props="cascadeTreeProps"
            class="cascade-tree"
          />
        </template>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button :disabled="statusDialog.loading" @click="statusDialog.visible = false">取消</el-button>
          <el-button
            :type="statusDialog.target?.status === 1 ? 'warning' : 'success'"
            :loading="statusDialog.loading"
            @click="handleStatusSubmit"
          >
            确定{{ statusDialog.target?.status === 1 ? '禁用' : '启用' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <el-drawer v-model="detailVisible" title="部门详情" size="440px">
      <el-empty v-if="!selectedDepartment" description="请选择部门" />
      <el-descriptions v-else :column="1" border>
        <el-descriptions-item label="部门名称">{{ selectedDepartment.name }}</el-descriptions-item>
        <el-descriptions-item label="父级名称">{{ selectedDepartment.parentName || '组织根节点' }}</el-descriptions-item>
        <el-descriptions-item label="完整路径">{{ getDepartmentPath(selectedDepartment.id) }}</el-descriptions-item>
        <el-descriptions-item label="层级">{{ getLevelLabel(selectedDepartment.level) }}</el-descriptions-item>
        <el-descriptions-item label="排序">{{ selectedDepartment.sortOrder }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="selectedDepartment.status === 1 ? 'success' : 'danger'" size="small">
            {{ selectedDepartment.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="负责人">{{ getManagerName(selectedDepartment.managerUserId) }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(selectedDepartment.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(selectedDepartment.updatedAt) }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ selectedDepartment.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Delete,
  Edit,
  OfficeBuilding,
  Plus,
  Refresh,
  SwitchButton,
  View,
  CircleCheck,
  CircleClose,
  Grid,
  CollectionTag,
  User,
  Folder
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import {
  changeDepartmentStatusApi,
  createDepartmentApi,
  deleteDepartmentApi,
  getDepartmentsApi,
  updateDepartmentApi
} from '@/api/department'
import { getUserDetailApi, getUsersApi } from '@/api/user'
import { debounce } from '@/utils/debounce'
import type { DepartmentCreateReq, DepartmentManageNode, DepartmentStatus, DepartmentUpdateReq } from '@/types/department'
import type { User as UserType } from '@/types/user'

const MAX_DEPARTMENT_LEVEL = 5
const ROOT_SELECT_VALUE = '__ROOT__'

type ParentOption = {
  id: string
  name: string
  level: number
  disabled?: boolean
  children?: ParentOption[]
}

const authStore = useAuthStore()
const loading = ref(false)
const detailVisible = ref(false)
const selectedDepartment = ref<DepartmentManageNode | null>(null)
const departments = ref<DepartmentManageNode[]>([])
const formRef = ref<FormInstance>()
const parentSelectValue = ref(ROOT_SELECT_VALUE)
const cascadeTreeRef = ref<any>()
const tableRef = ref()
const managerNameMap = ref<Record<string, string>>({})
const managerLoadingIds = reactive(new Set<string>())
const managerUserOptions = ref<UserType[]>([])
const managerSearch = reactive({
  loading: false,
  keyword: ''
})

const saveDialog = reactive({
  visible: false,
  loading: false,
  mode: 'create' as 'create' | 'edit',
  target: null as DepartmentManageNode | null
})

const statusDialog = reactive({
  visible: false,
  loading: false,
  target: null as DepartmentManageNode | null,
  children: [] as DepartmentManageNode[]
})

const form = reactive({
  name: '',
  parentId: null as string | null,
  sortOrder: 0,
  managerUserId: '',
  status: 1 as DepartmentStatus,
  remark: ''
})

const treeProps = {
  children: 'children'
}

const treeSelectProps = {
  label: 'name',
  value: 'id',
  children: 'children',
  disabled: 'disabled'
}

const cascadeTreeProps = {
  label: 'name',
  children: 'children'
}

const rules = reactive<FormRules>({
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  sortOrder: [{ required: true, message: '请输入排序值', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
})

const canCreateEditDelete = computed(() => authStore.isSuperAdmin)
const canToggleStatus = computed(() => authStore.isSuperAdmin || authStore.isDeptManager)
const flatDepartments = computed(() => flattenDepartments(departments.value))
const shouldChooseCascadeDepartments = computed(() => {
  return !!statusDialog.target && statusDialog.target.status === 1 && statusDialog.children.length > 0
})

const departmentStats = computed(() => {
  const flat = flatDepartments.value
  return {
    total: flat.length,
    enabled: flat.filter(item => item.status === 1).length,
    levelOne: flat.filter(item => item.level === 1).length,
    children: flat.filter(item => item.level > 1).length,
    disabled: flat.filter(item => item.status === 0).length
  }
})

const parentOptions = computed(() => [
  {
    id: ROOT_SELECT_VALUE,
    name: '一级部门',
    level: 0,
    disabled: isRootParentDisabled(),
    children: departments.value.map(item => toParentOption(item))
  }
])

const normalizeDepartmentTree = (items: DepartmentManageNode[]): DepartmentManageNode[] => {
  return items.map(item => ({
    ...item,
    id: String(item.id),
    parentId: item.parentId == null ? null : String(item.parentId),
    parentName: item.parentName ?? null,
    level: Number(item.level) || 1,
    sortOrder: Number(item.sortOrder) || 0,
    managerUserId: item.managerUserId == null ? null : String(item.managerUserId),
    status: item.status === 0 ? 0 : 1,
    remark: item.remark ?? null,
    createdAt: item.createdAt || '',
    updatedAt: item.updatedAt || '',
    hasChildren: Boolean(item.hasChildren || item.children?.length),
    memberCount: Number(item.memberCount) || 0,
    projectCount: Number(item.projectCount) || 0,
    children: Array.isArray(item.children) ? normalizeDepartmentTree(item.children) : []
  }))
}

const flattenDepartments = (items: DepartmentManageNode[]): DepartmentManageNode[] => {
  return items.flatMap(item => [item, ...flattenDepartments(item.children || [])])
}

const toParentOption = (item: DepartmentManageNode): ParentOption => ({
  id: item.id,
  name: item.name + ' · ' + getLevelLabel(item.level),
  level: item.level,
  disabled: isParentDisabled(item),
  children: (item.children || []).map(child => toParentOption(child))
})

const isRootParentDisabled = () => {
  if (saveDialog.mode !== 'edit' || !saveDialog.target) return false
  return 1 + getSubtreeDepthSpan(saveDialog.target) > MAX_DEPARTMENT_LEVEL
}

const isParentDisabled = (item: DepartmentManageNode) => {
  if (saveDialog.mode === 'create') return item.level >= MAX_DEPARTMENT_LEVEL
  if (!saveDialog.target) return false
  const blockedIds = getSelfAndDescendantIds(saveDialog.target)
  if (blockedIds.has(item.id)) return true
  return item.level + 1 + getSubtreeDepthSpan(saveDialog.target) > MAX_DEPARTMENT_LEVEL
}

const getSelfAndDescendantIds = (node: DepartmentManageNode) => {
  const ids = new Set<string>([node.id])
  flattenDepartments(node.children || []).forEach(item => ids.add(item.id))
  return ids
}

const getSubtreeDepthSpan = (node: DepartmentManageNode) => {
  const descendants = flattenDepartments(node.children || [])
  const maxLevel = descendants.reduce((max, item) => Math.max(max, item.level), node.level)
  return maxLevel - node.level
}


const getLevelLabel = (level?: number) => {
  const safeLevel = Number(level) || 1
  if (safeLevel === 1) return '一级'
  if (safeLevel === 2) return '二级'
  return safeLevel + '级'
}

const getLevelTagType = (level?: number) => {
  if (level === 1) return 'success'
  if (level && level >= MAX_DEPARTMENT_LEVEL) return 'danger'
  return 'warning'
}

const getDepartmentRowClassName = ({ row }: { row: DepartmentManageNode }) => {
  return 'department-row department-row--level-' + Math.min(row.level || 1, MAX_DEPARTMENT_LEVEL)
}

const getDepartmentPath = (id: string) => {
  const path = findPath(departments.value, id)
  return path.length > 0 ? path.map(item => item.name).join(' / ') : '-'
}

const findPath = (items: DepartmentManageNode[], targetId: string, parents: DepartmentManageNode[] = []): DepartmentManageNode[] => {
  for (const item of items) {
    const currentPath = [...parents, item]
    if (item.id === targetId) return currentPath
    const childPath = findPath(item.children || [], targetId, currentPath)
    if (childPath.length > 0) return childPath
  }
  return []
}

const formatDateTime = (value?: string | null) => {
  if (!value) return '-'
  return value.replace('T', ' ').replace(/\.\d+Z?$/, '').replace(/Z$/, '')
}

const normalizeManagerId = (managerUserId?: string | null) => {
  return managerUserId?.trim() || ''
}

const getManagerDisplayName = (user: UserType) => {
  return user.realName || user.username || '未命名用户'
}

const getManagerName = (managerUserId?: string | null) => {
  const managerId = normalizeManagerId(managerUserId)
  if (!managerId) return '未设置'
  return managerNameMap.value[managerId] || '姓名加载中'
}

const formatManagerOptionLabel = (user: UserType) => {
  const name = getManagerDisplayName(user)
  const username = user.username ? '（' + user.username + '）' : ''
  const dept = user.deptName ? ' - ' + user.deptName : ''
  return name + username + dept
}

const getSelectedManagerOptionLabel = () => {
  const managerId = normalizeManagerId(form.managerUserId)
  if (!managerId) return '未设置负责人'
  const selectedUser = managerUserOptions.value.find(user => user.id === managerId)
  return selectedUser ? formatManagerOptionLabel(selectedUser) : getManagerName(managerId)
}

const cacheManagerUser = (user: UserType) => {
  managerNameMap.value = {
    ...managerNameMap.value,
    [user.id]: getManagerDisplayName(user)
  }
}

const mergeManagerUserOptions = (users: UserType[]) => {
  users.forEach(cacheManagerUser)
  const currentManagerId = normalizeManagerId(form.managerUserId)
  const selectedOption = managerUserOptions.value.find(user => user.id === currentManagerId)
  const merged = selectedOption ? [selectedOption] : []
  users.forEach(user => {
    if (!merged.some(item => item.id === user.id)) merged.push(user)
  })
  managerUserOptions.value = merged
}

const handleRowClick = (row: DepartmentManageNode, _column: any, event: Event) => {
  const target = event.target as HTMLElement
  if (target.closest('.row-actions') || target.closest('.el-button')) {
    return
  }
  if (row.children && row.children.length > 0) {
    tableRef.value?.toggleRowExpansion(row)
  }
}

const getChildrenTooltip = (row: DepartmentManageNode) => {
  const deptName = row.name || '未命名部门'
  if (row.children && row.children.length > 0) {
    return `${deptName}：该部门有${row.children.length}个下级部门`
  }
  return `${deptName}：当前部门为最小部门`
}

const isManagerLoading = (managerUserId?: string | null) => {
  const managerId = normalizeManagerId(managerUserId)
  return !!managerId && managerLoadingIds.has(managerId)
}

const fetchManagerNameById = async (managerUserId?: string | null) => {
  const managerId = normalizeManagerId(managerUserId)
  const hasOption = managerUserOptions.value.some(item => item.id === managerId)
  if (!managerId || (managerNameMap.value[managerId] && hasOption) || managerLoadingIds.has(managerId)) return
  managerLoadingIds.add(managerId)
  try {
    const user = await getUserDetailApi(managerId)
    cacheManagerUser(user)
    if (!managerUserOptions.value.some(item => item.id === user.id)) {
      managerUserOptions.value = [user, ...managerUserOptions.value]
    }
  } catch (error) {
    managerNameMap.value = {
      ...managerNameMap.value,
      [managerId]: managerNameMap.value[managerId] || '用户不可用'
    }
    console.error(error)
  } finally {
    managerLoadingIds.delete(managerId)
  }
}

const fetchManagerNames = async () => {
  const managerIds = Array.from(new Set(
    flatDepartments.value
      .map(item => item.managerUserId)
      .filter((managerId): managerId is string => Boolean(managerId))
  ))
  await Promise.all(managerIds.map(managerId => fetchManagerNameById(managerId)))
}

const getManagerSearchDeptId = () => {
  if (saveDialog.mode === 'edit' && saveDialog.target) return saveDialog.target.id
  return form.parentId || undefined
}

const searchManagerUsers = async (keyword = '') => {
  managerSearch.keyword = keyword
  managerSearch.loading = true
  try {
    const data = await getUsersApi({
      keyword: keyword.trim() || undefined,
      deptId: getManagerSearchDeptId(),
      status: true,
      page: 1,
      size: 20
    })
    mergeManagerUserOptions(data.records || [])
  } catch (error) {
    console.error(error)
  } finally {
    managerSearch.loading = false
  }
}

const searchManagerUsersDebounced = debounce((keyword: string) => {
  void searchManagerUsers(keyword)
}, 260)

const handleManagerSelectVisibleChange = (visible: boolean) => {
  if (visible && managerUserOptions.value.length === 0) {
    void searchManagerUsers(managerSearch.keyword)
  }
}

const handleManagerChange = (managerUserId?: string) => {
  if (managerUserId) void fetchManagerNameById(managerUserId)
}

const emptyToNull = (value: string) => {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

const buildCreatePayload = (): DepartmentCreateReq => ({
  name: form.name.trim(),
  parentId: form.parentId,
  sortOrder: form.sortOrder,
  managerUserId: emptyToNull(form.managerUserId),
  status: form.status,
  remark: emptyToNull(form.remark)
})

const buildUpdatePayload = (): DepartmentUpdateReq => ({
  name: form.name.trim(),
  parentId: form.parentId,
  sortOrder: form.sortOrder,
  managerUserId: emptyToNull(form.managerUserId),
  remark: emptyToNull(form.remark)
})

const fetchDepartments = async () => {
  loading.value = true
  try {
    const data = await getDepartmentsApi()
    departments.value = normalizeDepartmentTree(data)
    await fetchManagerNames()
  } catch (error) {
    departments.value = []
    console.error(error)
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.name = ''
  form.parentId = null
  form.sortOrder = 0
  form.managerUserId = ''
  form.status = 1
  form.remark = ''
  parentSelectValue.value = ROOT_SELECT_VALUE
  managerUserOptions.value = []
  managerSearch.keyword = ''
}

const openCreateDialog = (parent?: DepartmentManageNode) => {
  if (!canCreateEditDelete.value) return
  resetForm()
  saveDialog.mode = 'create'
  saveDialog.target = null
  if (parent) {
    form.parentId = parent.id
    parentSelectValue.value = parent.id
  }
  saveDialog.visible = true
  void searchManagerUsers('')
}

const openEditDialog = (row: DepartmentManageNode) => {
  if (!canCreateEditDelete.value) return
  saveDialog.mode = 'edit'
  saveDialog.target = row
  form.name = row.name
  form.parentId = row.parentId
  form.sortOrder = row.sortOrder
  form.managerUserId = row.managerUserId || ''
  form.status = row.status
  form.remark = row.remark || ''
  parentSelectValue.value = row.parentId || ROOT_SELECT_VALUE
  managerUserOptions.value = []
  saveDialog.visible = true
  void fetchManagerNameById(row.managerUserId)
  void searchManagerUsers('')
}

const handleParentChange = (value: string) => {
  form.parentId = value === ROOT_SELECT_VALUE ? null : value
  managerUserOptions.value = managerUserOptions.value.filter(user => user.id === form.managerUserId)
  if (saveDialog.visible) void searchManagerUsers(managerSearch.keyword)
}

const openDetail = (row: DepartmentManageNode) => {
  selectedDepartment.value = row
  detailVisible.value = true
}

const handleSaveDialogClosed = () => {
  formRef.value?.resetFields()
  resetForm()
  saveDialog.target = null
}

const handleSave = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    saveDialog.loading = true
    try {
      if (saveDialog.mode === 'create') {
        await createDepartmentApi(buildCreatePayload())
        ElMessage.success('创建成功')
      } else if (saveDialog.target) {
        await updateDepartmentApi(saveDialog.target.id, buildUpdatePayload())
        ElMessage.success('保存成功')
      }
      saveDialog.visible = false
      await fetchDepartments()
    } catch (error) {
      console.error(error)
    } finally {
      saveDialog.loading = false
    }
  })
}

const openStatusDialog = async (row: DepartmentManageNode) => {
  if (!canToggleStatus.value) return
  statusDialog.target = row
  statusDialog.children = row.children || []

  if (row.status === 1 && statusDialog.children.length > 0) {
    statusDialog.visible = true
    return
  }

  const nextStatus: DepartmentStatus = row.status === 1 ? 0 : 1
  const actionText = nextStatus === 1 ? '启用' : '禁用'
  const message = nextStatus === 0
    ? `确定要禁用「${row.name}」吗？禁用后该部门不应再作为新用户、项目、资料等归属部门选择，历史数据保留。`
    : `确定要启用「${row.name}」吗？`

  try {
    await ElMessageBox.confirm(message, `${actionText}确认`, {
      confirmButtonText: actionText,
      cancelButtonText: '取消',
      type: nextStatus === 0 ? 'warning' : 'success'
    })
    await submitStatusChange(row, nextStatus, [])
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const submitStatusChange = async (row: DepartmentManageNode, status: DepartmentStatus, cascadeDeptIds: string[]) => {
  statusDialog.loading = true
  try {
    await changeDepartmentStatusApi(row.id, { status, cascadeDeptIds })
    ElMessage.success(status === 1 ? '启用成功' : '禁用成功')
    statusDialog.visible = false
    await fetchDepartments()
  } catch (error) {
    console.error(error)
  } finally {
    statusDialog.loading = false
  }
}

const handleStatusSubmit = async () => {
  if (!statusDialog.target) return
  const nextStatus: DepartmentStatus = statusDialog.target.status === 1 ? 0 : 1
  const cascadeDeptIds = shouldChooseCascadeDepartments.value
    ? (cascadeTreeRef.value?.getCheckedKeys(false) || []).map(String)
    : []
  await submitStatusChange(statusDialog.target, nextStatus, cascadeDeptIds)
}

const handleStatusDialogClosed = () => {
  statusDialog.target = null
  statusDialog.children = []
}

const handleDelete = async (row: DepartmentManageNode) => {
  if (!canCreateEditDelete.value) return
  try {
    await ElMessageBox.confirm(
      `确定要删除部门「${row.name}」吗？仅空部门可删除。若部门下存在子部门、用户、项目、资料、文件夹或审批流程引用，请先调整引用或改用禁用。删除仅用于清理未被使用的空部门；已有业务引用的部门请使用禁用。`,
      '删除确认',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )
    await deleteDepartmentApi(row.id)
    ElMessage.success('删除成功')
    await fetchDepartments()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(() => {
  fetchDepartments()
})
</script>

<style scoped>
.department-page {
  min-height: calc(100vh - 120px);
}

.department-card {
  min-height: calc(100vh - 120px);
  border-radius: 8px;
}

.page-header,
.page-title,
.page-actions,
.row-actions,
.dialog-footer,
.cascade-header,
.manager-cell {
  display: flex;
  align-items: center;
}

.page-header {
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-title {
  gap: 12px;
  color: var(--bd-color-ink);
}

.page-title-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.page-title-main {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
  color: var(--bd-color-ink);
}

.page-title-sub {
  font-size: 13px;
  font-weight: 400;
  color: var(--bd-color-muted);
  letter-spacing: 0.5px;
}

.page-actions,
.dialog-footer,
.row-actions {
  gap: 8px;
}

.page-actions :deep(.el-button),
.row-actions :deep(.el-button) {
  margin-left: 0;
}

.row-actions :deep(.el-button) {
  padding: 5px 10px;
  transition: all 0.2s;
}

.row-actions :deep(.el-button:hover) {
  background: rgba(60, 90, 120, 0.06);
}

.summary-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(140px, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.summary-item {
  position: relative;
  min-width: 0;
  padding: 18px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  cursor: default;
}

.summary-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.8) 0%, transparent 100%);
  opacity: 0;
  transition: opacity 0.3s;
}

.summary-item:hover::before {
  opacity: 1;
}

.summary-item:hover {
  transform: translateY(-6px) scale(1.02);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
  border-color: transparent;
}

.summary-indicator {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
}

.summary-item--total .summary-indicator {
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
}

.summary-item--enabled .summary-indicator {
  background: linear-gradient(90deg, #11998e 0%, #38ef7d 100%);
}

.summary-item--level-one .summary-indicator {
  background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
}

.summary-item--children .summary-indicator {
  background: linear-gradient(90deg, #fa709a 0%, #fee140 100%);
}

.summary-item--disabled .summary-indicator {
  background: linear-gradient(90deg, #ff6b6b 0%, #ee5a6f 100%);
}

.summary-content {
  display: flex;
  align-items: center;
  gap: 14px;
}

.summary-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.summary-item:hover .summary-icon {
  transform: scale(1.1) rotate(5deg);
}

.summary-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.summary-label {
  color: var(--bd-color-muted);
  font-size: 13px;
  line-height: 1.3;
  font-weight: 500;
}

.summary-value {
  color: var(--bd-color-ink);
  font-size: 32px;
  line-height: 1;
  font-weight: 700;
}

.department-table {
  width: 100%;
}

.department-table :deep(.el-table__header th) {
  font-weight: 600;
  border-bottom: 2px solid var(--bd-color-border-soft);
}

.department-table :deep(.el-table__row) {
  cursor: pointer;
  transition: background-color 0.2s;
}

.department-table :deep(.department-row--level-1 > td) {
  background: linear-gradient(90deg, rgba(60, 90, 120, 0.06) 0%, rgba(60, 90, 120, 0.02) 100%);
  font-weight: 500;
}

.department-table :deep(.department-row--level-2 > td) {
  background: rgba(60, 90, 120, 0.02);
}

.department-table :deep(.department-row--level-3 > td) {
  background: rgba(60, 90, 120, 0.01);
}

.department-table :deep(.el-table__body-wrapper .el-table__row.el-table__row--striped:not(.department-row--level-1) > td) {
  background: rgba(0, 0, 0, 0.015);
}

.dept-tree-cell {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  min-height: 48px;
  padding: 4px 0;
}

.dept-tree-cell--level-1 {
  padding-left: 8px;
}

.dept-tree-cell--level-2 {
  padding-left: 56px;
}

.dept-tree-cell--level-3 {
  padding-left: 104px;
}

.dept-tree-cell--level-4 {
  padding-left: 152px;
}

.dept-tree-cell--level-5 {
  padding-left: 200px;
}

.dept-tree-cell--level-1 .dept-name {
  font-size: 16px;
  font-weight: 700;
}

.dept-tree-cell--level-2 .dept-name {
  font-size: 15px;
  font-weight: 600;
}

.dept-tree-cell--level-3 .dept-name {
  font-size: 14px;
  font-weight: 500;
}

.dept-tree-cell--level-4 .dept-name,
.dept-tree-cell--level-5 .dept-name {
  font-size: 14px;
  font-weight: 400;
}

.dept-node-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.2s;
}

.dept-tree-cell--level-1 .dept-node-icon {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, rgba(60, 90, 120, 0.9) 0%, rgba(60, 90, 120, 0.7) 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(60, 90, 120, 0.3);
}

.dept-tree-cell--level-2 .dept-node-icon {
  width: 38px;
  height: 38px;
  background: rgba(60, 90, 120, 0.12);
  color: rgba(60, 90, 120, 0.9);
}

.dept-tree-cell--level-3 .dept-node-icon {
  width: 34px;
  height: 34px;
  background: rgba(60, 90, 120, 0.08);
  color: rgba(60, 90, 120, 0.8);
}

.dept-tree-cell--level-4 .dept-node-icon,
.dept-tree-cell--level-5 .dept-node-icon {
  width: 30px;
  height: 30px;
  background: rgba(60, 90, 120, 0.04);
  color: rgba(60, 90, 120, 0.7);
}

.dept-node-main,
.dept-node-title,
.dept-node-meta,
.manager-cell {
  min-width: 0;
}

.dept-node-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.dept-node-title,
.dept-node-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dept-name {
  min-width: 0;
  overflow: hidden;
  color: var(--bd-color-ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dept-node-meta {
  color: var(--bd-color-muted);
  font-size: 12px;
  line-height: 18px;
}

.dept-meta-pill {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 6px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 6px;
  background: #fff;
  color: var(--bd-color-muted);
}

.count-tag {
  display: inline-flex !important;
  align-items: center;
  gap: 4px;
  padding: 4px 10px !important;
  transition: transform 0.2s;
  cursor: default;
}

.count-tag:hover {
  transform: scale(1.05);
}

.count-tag--member {
  border-color: #409eff;
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
}

.count-tag--project {
  border-color: #e6a23c;
  color: #e6a23c;
  background: rgba(230, 162, 60, 0.1);
}

.manager-cell {
  gap: 6px;
  color: var(--bd-color-ink);
  font-weight: 600;
}

.manager-cell--unset {
  color: var(--bd-color-muted);
  font-weight: 400;
}

.form-tip {
  margin-top: 6px;
  color: var(--bd-color-muted);
  font-size: 12px;
  line-height: 18px;
}

.manager-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}

.manager-option__name {
  min-width: 0;
  overflow: hidden;
  color: var(--bd-color-ink);
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.manager-option__meta {
  flex: 0 0 auto;
  color: var(--bd-color-muted);
  font-size: 12px;
}

.manager-empty {
  padding: 12px;
  color: var(--bd-color-muted);
  font-size: 13px;
  text-align: center;
}

.row-actions {
  justify-content: center;
  min-width: 0;
  flex-wrap: wrap;
  gap: 4px 8px;
}

.confirm-title {
  margin: 0 0 8px;
  color: var(--bd-color-ink);
  font-weight: 700;
  line-height: 22px;
}

.confirm-desc {
  margin: 0;
  color: var(--bd-color-muted);
  font-size: 13px;
  line-height: 20px;
}

.cascade-header {
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  color: var(--bd-color-ink);
  font-weight: 700;
}

.cascade-tree {
  max-height: 280px;
  overflow: auto;
  padding: 8px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 8px;
  background: #fff;
}

:deep(.el-table__indent) {
  padding-left: 26px;
}

:deep(.el-table__expand-icon) {
  visibility: hidden;
  width: 0;
  padding: 0;
  margin: 0;
}

:deep(.el-table__body tr) {
  height: 20px;
}

@media (max-width: 1100px) {
  .summary-strip {
    grid-template-columns: repeat(3, minmax(130px, 1fr));
  }
}

@media (max-width: 720px) {
  .department-card,
  .department-page {
    min-height: auto;
  }

  .summary-strip {
    grid-template-columns: 1fr;
  }

  .page-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>

