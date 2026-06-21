<template>
  <el-dialog
    v-model="dialogVisible"
    title="新建文件夹"
    width="500px"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="上级文件夹" prop="parentId">
        <el-input v-model="parentFolderName" disabled />
      </el-form-item>
      <el-form-item label="文件夹名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入文件夹名称" maxlength="100" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注（可选）"
          maxlength="500"
        />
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
import { createFolderApi } from '@/api/folder'
import type { FolderCreateReq } from '@/types/folder'

const dialogVisible = ref(false)
const loading = ref(false)
const formRef = ref()
const parentFolderId = ref<string | null>(null)
const parentFolderName = ref('根目录')

const form = ref<FolderCreateReq>({
  parentId: null,
  name: '',
  remark: ''
})

const rules = {
  name: [
    { required: true, message: '请输入文件夹名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ]
}

const open = (parentId?: string, parentName?: string) => {
  parentFolderId.value = parentId || null
  parentFolderName.value = parentName || '根目录'
  form.value = {
    parentId: parentId || null,
    name: '',
    remark: ''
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
    await createFolderApi(form.value)
    ElMessage.success('创建成功')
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
