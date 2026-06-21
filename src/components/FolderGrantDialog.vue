<template>
  <el-dialog
    v-model="visible"
    title="文件夹授权管理"
    width="900px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading" class="grant-dialog">
      <!-- 当前文件夹信息 -->
      <el-descriptions :column="2" border size="small" class="folder-info">
        <el-descriptions-item label="文件夹">
          <el-icon><FolderOpened /></el-icon>
          {{ folderName }}
        </el-descriptions-item>
        <el-descriptions-item label="授权数量">
          <el-tag>{{ grantList.length }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 操作栏 -->
      <div class="toolbar">
        <el-button type="primary" :icon="Plus" @click="showCreateForm = true">
          新增授权
        </el-button>
        <el-button :icon="Refresh" @click="fetchGrantList">刷新</el-button>
      </div>

      <!-- 新增授权表单 -->
      <el-collapse-transition>
        <el-card v-if="showCreateForm" shadow="never" class="create-card">
          <template #header>
            <span>新增授权</span>
          </template>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
            <el-row :gutter="16">
              <el-col :span="12">
                <el-form-item label="授权对象" prop="subjectType">
                  <el-select v-model="form.subjectType" placeholder="请选择" @change="handleSubjectTypeChange">
                    <el-option label="用户" value="USER" />
                    <el-option label="角色" value="ROLE" />
                    <el-option label="部门" value="DEPT" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="对象 ID" prop="subjectId">
                  <el-select
                    v-if="form.subjectType === 'ROLE'"
                    v-model="form.subjectId"
                    placeholder="请选择角色"
                  >
                    <el-option label="超级管理员 (SUPER_ADMIN)" value="SUPER_ADMIN" />
                    <el-option label="文件夹管理员 (FOLDER_ADMIN)" value="FOLDER_ADMIN" />
                    <el-option label="部门经理 (DEPT_MANAGER)" value="DEPT_MANAGER" />
                    <el-option label="普通员工 (EMPLOYEE)" value="EMPLOYEE" />
                  </el-select>
                  <el-input
                    v-else
                    v-model="form.subjectId"
                    :placeholder="form.subjectType === 'USER' ? '请输入用户 ID' : '请输入部门 ID'"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="授权范围" prop="grantScope">
              <el-radio-group v-model="form.grantScope">
                <el-radio value="SELF">仅当前文件夹</el-radio>
                <el-radio value="SELF_AND_DESCENDANTS">当前及所有子文件夹</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="权限项" prop="permissionCodes">
              <el-checkbox-group v-model="form.permissionCodes">
                <el-row :gutter="8">
                  <el-col :span="8" v-for="perm in permissionOptions" :key="perm.value">
                    <el-checkbox :value="perm.value">
                      {{ perm.label }}
                    </el-checkbox>
                  </el-col>
                </el-row>
              </el-checkbox-group>
              <div class="quick-actions">
                <el-button link type="primary" size="small" @click="selectAllPermissions">全选</el-button>
                <el-button link type="primary" size="small" @click="selectReadOnly">仅查看</el-button>
                <el-button link type="primary" size="small" @click="form.permissionCodes = []">清空</el-button>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="submitting" @click="handleCreateSubmit">
                确定授权
              </el-button>
              <el-button @click="cancelCreate">取消</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-collapse-transition>

      <!-- 授权列表 -->
      <el-table :data="grantList" stripe border style="margin-top: 16px">
        <el-table-column label="授权对象" width="120">
          <template #default="{ row }">
            <el-tag :type="getSubjectTypeColor(row.subjectType)">
              {{ getSubjectTypeName(row.subjectType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="对象 ID/编码" prop="subjectId" min-width="180" show-overflow-tooltip />
        <el-table-column label="权限" width="160">
          <template #default="{ row }">
            <el-tag size="small">{{ getPermissionName(row.permissionCode) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="范围" width="140">
          <template #default="{ row }">
            <el-tag :type="row.grantScope === 'SELF' ? 'info' : 'warning'" size="small">
              {{ row.grantScope === 'SELF' ? '仅当前' : '含子目录' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="授权时间" prop="createdAt" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">
              撤销
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无授权记录" />
        </template>
      </el-table>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { FolderOpened, Plus, Refresh, Delete } from '@element-plus/icons-vue'
import {
  getFolderGrantsApi,
  createFolderGrantApi,
  deleteFolderGrantApi
} from '@/api/folderPermission'
import type {
  FolderGrant,
  FolderGrantCreateReq,
  SubjectType,
  FolderPermissionCode
} from '@/types/folderPermission'
import { formatDate } from '@/utils/format'

interface Props {
  modelValue: boolean
  folderId: string
  folderName: string
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.modelValue)
const loading = ref(false)
const submitting = ref(false)
const showCreateForm = ref(false)
const grantList = ref<FolderGrant[]>([])
const formRef = ref<FormInstance>()

const form = reactive<FolderGrantCreateReq>({
  subjectType: 'USER',
  subjectId: '',
  permissionCodes: [],
  grantScope: 'SELF',
  effectiveFrom: null,
  effectiveTo: null
})

const rules = reactive<FormRules>({
  subjectType: [{ required: true, message: '请选择授权对象类型', trigger: 'change' }],
  subjectId: [{ required: true, message: '请输入对象 ID', trigger: 'blur' }],
  grantScope: [{ required: true, message: '请选择授权范围', trigger: 'change' }],
  permissionCodes: [
    {
      required: true,
      message: '请至少选择一项权限',
      trigger: 'change',
      validator: (_rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一项权限'))
        } else {
          callback()
        }
      }
    }
  ]
})

const permissionOptions: { value: FolderPermissionCode; label: string }[] = [
  { value: 'FOLDER_VIEW', label: '查看' },
  { value: 'FOLDER_CREATE', label: '创建子文件夹' },
  { value: 'FOLDER_EDIT', label: '编辑' },
  { value: 'FOLDER_RENAME', label: '重命名' },
  { value: 'FOLDER_DELETE', label: '删除' },
  { value: 'FOLDER_MOVE', label: '移动' },
  { value: 'FOLDER_COPY', label: '复制' },
  { value: 'FOLDER_GRANT', label: '授权管理' },
  { value: 'FOLDER_MANAGER_SET', label: '管理员设置' }
]

const permissionMap: Record<string, string> = {
  FOLDER_VIEW: '查看',
  FOLDER_CREATE: '创建子文件夹',
  FOLDER_EDIT: '编辑',
  FOLDER_RENAME: '重命名',
  FOLDER_DELETE: '删除',
  FOLDER_MOVE: '移动',
  FOLDER_COPY: '复制',
  FOLDER_GRANT: '授权管理',
  FOLDER_MANAGER_SET: '管理员设置'
}

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val) {
      fetchGrantList()
    }
  }
)

watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 获取授权列表
const fetchGrantList = async () => {
  if (!props.folderId) return
  loading.value = true
  try {
    const res = await getFolderGrantsApi(props.folderId)
    grantList.value = res.data
  } catch (error) {
    // 错误已由拦截器处理
  } finally {
    loading.value = false
  }
}

// 授权对象类型变更
const handleSubjectTypeChange = () => {
  form.subjectId = ''
}

// 全选权限
const selectAllPermissions = () => {
  form.permissionCodes = permissionOptions.map(p => p.value)
}

// 仅选查看权限
const selectReadOnly = () => {
  form.permissionCodes = ['FOLDER_VIEW']
}

// 取消新增
const cancelCreate = () => {
  showCreateForm.value = false
  formRef.value?.resetFields()
  form.permissionCodes = []
}

// 提交新增
const handleCreateSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await createFolderGrantApi(props.folderId, { ...form })
        ElMessage.success('授权成功')
        showCreateForm.value = false
        formRef.value?.resetFields()
        form.permissionCodes = []
        fetchGrantList()
      } catch (error) {
        // 错误已由拦截器处理
      } finally {
        submitting.value = false
      }
    }
  })
}

// 删除授权
const handleDelete = async (row: FolderGrant) => {
  try {
    await ElMessageBox.confirm(
      `确定要撤销该授权吗？\n对象: ${getSubjectTypeName(row.subjectType)} (${row.subjectId})\n权限: ${getPermissionName(row.permissionCode)}`,
      '撤销确认',
      {
        confirmButtonText: '确定撤销',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteFolderGrantApi(props.folderId, row.grantId)
    ElMessage.success('撤销成功')
    fetchGrantList()
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已由拦截器处理
    }
  }
}

// 工具函数
const getSubjectTypeName = (type: SubjectType): string => {
  return { USER: '用户', ROLE: '角色', DEPT: '部门' }[type] || type
}

const getSubjectTypeColor = (type: SubjectType): string => {
  return { USER: 'primary', ROLE: 'success', DEPT: 'warning' }[type] || ''
}

const getPermissionName = (code: string): string => {
  return permissionMap[code] || code
}

const handleClose = () => {
  showCreateForm.value = false
  formRef.value?.resetFields()
  form.permissionCodes = []
}
</script>

<style scoped>
.grant-dialog {
  min-height: 400px;
}

.folder-info {
  margin-bottom: 16px;
}

.toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.create-card {
  margin-bottom: 16px;
  background-color: var(--el-fill-color-light);
}

.quick-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--el-border-color-lighter);
}
</style>
