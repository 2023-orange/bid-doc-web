<template>
  <el-dialog
    v-model="dialogVisible"
    title="编辑文件夹"
    width="500px"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="form" label-width="120px">
      <el-form-item label="文件夹名称">
        <el-input v-model="folderName" disabled />
      </el-form-item>
      <el-form-item label="备注">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注"
          maxlength="500"
        />
      </el-form-item>
      <el-form-item label="继承父级权限">
        <el-switch v-model="form.inheritPermission" />
      </el-form-item>
      <el-form-item label="排序号">
        <el-input-number v-model="form.sortNo" :min="0" :max="9999" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { updateFolderApi, getFolderDetailApi } from '@/api/folder'
import type { FolderUpdateReq } from '@/types/folder'

const dialogVisible = ref(false)
const loading = ref(false)
const folderId = ref<string>('')
const folderName = ref<string>('')

const form = ref<FolderUpdateReq>({
  remark: '',
  inheritPermission: true,
  sortNo: 0
})

const open = async (id: string) => {
  folderId.value = id
  loading.value = true
  try {
    const detail = await getFolderDetailApi(id)
    folderName.value = detail.name
    form.value = {
      remark: detail.remark || '',
      inheritPermission: detail.inheritPermission,
      sortNo: detail.sortNo
    }
    dialogVisible.value = true
  } catch (error) {
    console.error(error)
    ElMessage.error('加载文件夹信息失败')
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  dialogVisible.value = false
}

const emit = defineEmits<{
  success: []
}>()

const handleSubmit = async () => {
  loading.value = true
  try {
    await updateFolderApi(folderId.value, form.value)
    ElMessage.success('更新成功')
    emit('success')
    handleClose()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

defineExpose({
  open
})
</script>
