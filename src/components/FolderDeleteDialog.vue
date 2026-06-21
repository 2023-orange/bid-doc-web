<template>
  <el-dialog
    v-model="dialogVisible"
    title="删除文件夹"
    width="500px"
    @close="handleClose"
  >
    <el-alert
      title="删除警告"
      type="warning"
      description="删除文件夹将同时删除其下的所有子文件夹和文档，且不可恢复，请谨慎操作！"
      :closable="false"
      show-icon
      style="margin-bottom: 20px"
    />
    <p>确定要删除文件夹 <strong>{{ folderName }}</strong> 吗？</p>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="danger" :loading="loading" @click="handleSubmit">确定删除</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { deleteFolderApi } from '@/api/folder'

const dialogVisible = ref(false)
const loading = ref(false)
const folderId = ref<string>('')
const folderName = ref<string>('')

const open = (id: string, name: string) => {
  folderId.value = id
  folderName.value = name
  dialogVisible.value = true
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
    await deleteFolderApi(folderId.value)
    ElMessage.success('删除成功')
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
