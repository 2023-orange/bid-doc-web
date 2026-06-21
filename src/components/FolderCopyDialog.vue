<template>
  <el-dialog
    v-model="visible"
    title="复制文件夹"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form :model="form" label-width="100px">
      <el-form-item label="当前文件夹">
        <el-input :value="folderName" disabled />
      </el-form-item>
      <el-form-item label="目标位置" required>
        <el-tree-select
          v-model="form.targetParentId"
          :data="treeData"
          :props="treeProps"
          :load="loadNode"
          lazy
          check-strictly
          placeholder="请选择目标父文件夹"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="新名称">
        <el-input
          v-model="form.targetName"
          placeholder="留空则使用原名称"
          clearable
        />
      </el-form-item>
      <el-alert
        title="注意事项"
        type="info"
        :closable="false"
        show-icon
        style="margin-top: 12px"
      >
        <ul style="margin: 0; padding-left: 20px">
          <li>将复制整个文件夹树（包含所有子文件夹）</li>
          <li>不会复制授权和管理员设置</li>
          <li>复制后层级不能超过 8 层</li>
          <li>目标位置不能有同名文件夹</li>
        </ul>
      </el-alert>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        确定复制
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getFolderTreeRootApi, getFolderChildrenApi, copyFolderApi } from '@/api/folder'
import type { FolderTreeNode } from '@/types/folder'

interface Props {
  modelValue: boolean
  folderId: string
  folderName: string
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.modelValue)
const loading = ref(false)
const treeData = ref<FolderTreeNode[]>([])

const form = ref({
  targetParentId: '',
  targetName: ''
})

const treeProps = {
  label: 'name',
  children: 'children',
  isLeaf: (data: any) => !data.hasChildren
}

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val) {
      loadRootFolders()
      form.value.targetParentId = ''
      form.value.targetName = ''
    }
  }
)

watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 加载根文件夹
const loadRootFolders = async () => {
  try {
    const res = await getFolderTreeRootApi()
    treeData.value = res.data
  } catch (error) {
    ElMessage.error('加载文件夹树失败')
  }
}

// 懒加载子节点
const loadNode = async (node: any, resolve: any) => {
  if (node.level === 0) {
    resolve(treeData.value)
  } else {
    try {
      const res = await getFolderChildrenApi(node.data.id)
      resolve(res.data)
    } catch (error) {
      resolve([])
    }
  }
}

// 提交复制
const handleSubmit = async () => {
  if (!form.value.targetParentId) {
    ElMessage.warning('请选择目标位置')
    return
  }

  loading.value = true
  try {
    await copyFolderApi(props.folderId, {
      targetParentId: form.value.targetParentId,
      targetName: form.value.targetName || undefined
    })
    ElMessage.success('复制成功')
    visible.value = false
    emit('success')
  } catch (error) {
    // 错误已由拦截器处理
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  form.value.targetParentId = ''
  form.value.targetName = ''
}
</script>
