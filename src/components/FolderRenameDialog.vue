<template>
  <el-dialog
    v-model="dialogVisible"
    title="重命名文件夹"
    width="500px"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="文件夹名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入新的文件夹名称" maxlength="100" />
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
import { renameFolderApi } from '@/api/folder'
import type { FolderRenameReq } from '@/types/folder'

const dialogVisible = ref(false)
const loading = ref(false)
const formRef = ref()
const folderId = ref<string>('')

const form = ref<FolderRenameReq>({
  name: ''
})

const rules = {
  name: [
    { required: true, message: '请输入文件夹名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ]
}

const open = (id: string, currentName: string) => {
  folderId.value = id
  form.value = {
    name: currentName
  }
  dialogVisible.value = true
}

const handleClose = () => {
  dialogVisible.value = false
  formRef.value?.resetFields()
}

const emit = defineEmits<{
  success: []
}>()

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  loading.value = true
  try {
    await renameFolderApi(folderId.value, form.value)
    ElMessage.success('重命名成功')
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
