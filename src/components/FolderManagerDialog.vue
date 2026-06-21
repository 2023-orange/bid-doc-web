<template>
  <el-dialog
    v-model="visible"
    title="文件夹管理员管理"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading" class="manager-dialog">
      <!-- 当前文件夹信息 -->
      <el-descriptions :column="2" border size="small" class="folder-info">
        <el-descriptions-item label="文件夹">
          <el-icon><FolderOpened /></el-icon>
          {{ folderName }}
        </el-descriptions-item>
        <el-descriptions-item label="管理员数量">
          <el-tag>{{ managerList.length }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 提示信息 -->
      <el-alert
        title="管理员说明"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 16px"
      >
        <ul style="margin: 0; padding-left: 20px; font-size: 13px">
          <li>被设置为管理员的用户必须先持有 <el-tag size="small">FOLDER_ADMIN</el-tag> 角色</li>
          <li>管理员对文件夹拥有管理资格（可编辑/授权/设置管理员）</li>
          <li>根级文件夹不允许设置管理员</li>
        </ul>
      </el-alert>

      <!-- 操作栏 -->
      <div class="toolbar">
        <el-button type="primary" :icon="Plus" @click="showCreateForm = true">
          新增管理员
        </el-button>
        <el-button :icon="Refresh" @click="fetchManagerList">刷新</el-button>
      </div>

      <!-- 新增管理员表单 -->
      <el-collapse-transition>
        <el-card v-if="showCreateForm" shadow="never" class="create-card">
          <template #header>
            <span>新增管理员</span>
          </template>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
            <el-form-item label="用户 ID" prop="userId">
              <el-input
                v-model="form.userId"
                placeholder="请输入用户 ID（用户必须持有 FOLDER_ADMIN 角色）"
              />
            </el-form-item>
            <el-form-item label="管理范围" prop="manageScope">
              <el-radio-group v-model="form.manageScope">
                <el-radio value="SELF">仅当前文件夹</el-radio>
                <el-radio value="SELF_AND_DESCENDANTS">当前及所有子文件夹</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitting" @click="handleCreateSubmit">
                确定添加
              </el-button>
              <el-button @click="cancelCreate">取消</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-collapse-transition>

      <!-- 管理员列表 -->
      <el-table :data="managerList" stripe border style="margin-top: 16px">
        <el-table-column label="用户 ID" prop="userId" min-width="180" show-overflow-tooltip />
        <el-table-column label="管理范围" width="180">
          <template #default="{ row }">
            <el-tag :type="row.manageScope === 'SELF' ? 'info' : 'warning'">
              {{ row.manageScope === 'SELF' ? '仅当前' : '含子目录' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="设置时间" prop="createdAt" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="设置人" prop="createdBy" width="120" show-overflow-tooltip />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">
              移除
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无管理员" />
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
  getFolderManagersApi,
  createFolderManagerApi,
  deleteFolderManagerApi
} from '@/api/folderPermission'
import type { FolderManager, FolderManagerCreateReq } from '@/types/folderPermission'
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
const managerList = ref<FolderManager[]>([])
const formRef = ref<FormInstance>()

const form = reactive<FolderManagerCreateReq>({
  userId: '',
  manageScope: 'SELF'
})

const rules = reactive<FormRules>({
  userId: [{ required: true, message: '请输入用户 ID', trigger: 'blur' }],
  manageScope: [{ required: true, message: '请选择管理范围', trigger: 'change' }]
})

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val) {
      fetchManagerList()
    }
  }
)

watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 获取管理员列表
const fetchManagerList = async () => {
  if (!props.folderId) return
  loading.value = true
  try {
    const res = await getFolderManagersApi(props.folderId)
    managerList.value = res.data
  } catch (error) {
    // 错误已由拦截器处理
  } finally {
    loading.value = false
  }
}

// 取消新增
const cancelCreate = () => {
  showCreateForm.value = false
  formRef.value?.resetFields()
}

// 提交新增
const handleCreateSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await createFolderManagerApi(props.folderId, { ...form })
        ElMessage.success('添加成功')
        showCreateForm.value = false
        formRef.value?.resetFields()
        fetchManagerList()
      } catch (error) {
        // 错误已由拦截器处理
      } finally {
        submitting.value = false
      }
    }
  })
}

// 删除管理员
const handleDelete = async (row: FolderManager) => {
  try {
    await ElMessageBox.confirm(
      `确定要移除管理员 (用户 ID: ${row.userId}) 吗？`,
      '移除确认',
      {
        confirmButtonText: '确定移除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteFolderManagerApi(props.folderId, row.managerId)
    ElMessage.success('移除成功')
    fetchManagerList()
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已由拦截器处理
    }
  }
}

const handleClose = () => {
  showCreateForm.value = false
  formRef.value?.resetFields()
}
</script>

<style scoped>
.manager-dialog {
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
</style>
