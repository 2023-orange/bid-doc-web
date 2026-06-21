<template>
  <el-dialog
    v-model="visible"
    title="批量删除文件夹"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-alert
      title="批量删除说明"
      type="warning"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    >
      <ul style="margin: 0; padding-left: 20px; font-size: 13px">
        <li>选中的文件夹将被级联软删除（包含所有子文件夹）</li>
        <li>任一文件夹删除失败将整体回滚（事务原子）</li>
        <li>父子关系自动去重：若集合内某 id 的祖先也在集合中，仅删除祖先即可</li>
        <li>根级文件夹仅 SUPER_ADMIN 可删除</li>
      </ul>
    </el-alert>

    <div class="batch-tree-container">
      <div class="tree-toolbar">
        <span class="selected-count">已选择: {{ checkedKeys.length }} 个文件夹</span>
        <el-button link type="primary" size="small" @click="handleExpandAll">
          {{ allExpanded ? '收起全部' : '展开全部' }}
        </el-button>
      </div>

      <el-tree
        ref="treeRef"
        :data="treeData"
        :props="treeProps"
        :load="loadNode"
        lazy
        node-key="id"
        show-checkbox
        check-strictly
        @check-change="handleCheckChange"
      >
        <template #default="{ data }">
          <span class="tree-node">
            <el-icon><Folder /></el-icon>
            <span>{{ data.name }}</span>
            <el-tag v-if="data.level === 0" size="small" type="warning">根级</el-tag>
          </span>
        </template>
      </el-tree>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button
        type="danger"
        :loading="loading"
        :disabled="checkedKeys.length === 0"
        @click="handleSubmit"
      >
        删除选中的 {{ checkedKeys.length }} 个文件夹
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Folder } from '@element-plus/icons-vue'
import { getFolderTreeRootApi, getFolderChildrenApi, batchDeleteFoldersApi } from '@/api/folder'
import type { FolderTreeNode } from '@/types/folder'

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.modelValue)
const loading = ref(false)
const treeRef = ref()
const treeData = ref<FolderTreeNode[]>([])
const checkedKeys = ref<string[]>([])
const allExpanded = ref(false)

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
      checkedKeys.value = []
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

// 选中变化
const handleCheckChange = () => {
  const checked = treeRef.value?.getCheckedKeys() || []
  checkedKeys.value = checked
}

// 展开/收起全部
const handleExpandAll = () => {
  allExpanded.value = !allExpanded.value
  const nodes = treeRef.value?.store?.nodesMap || {}
  Object.values(nodes).forEach((node: any) => {
    node.expanded = allExpanded.value
  })
}

// 提交批量删除
const handleSubmit = async () => {
  if (checkedKeys.value.length === 0) {
    ElMessage.warning('请至少选择一个文件夹')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${checkedKeys.value.length} 个文件夹吗？此操作将级联删除所有子文件夹和相关数据，且无法恢复。`,
      '批量删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )

    loading.value = true
    await batchDeleteFoldersApi({ folderIds: checkedKeys.value })
    ElMessage.success(`成功删除 ${checkedKeys.value.length} 个文件夹`)
    visible.value = false
    emit('success')
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已由拦截器处理
    }
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  checkedKeys.value = []
  allExpanded.value = false
}
</script>

<style scoped>
.batch-tree-container {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  padding: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.tree-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.selected-count {
  font-size: 14px;
  color: var(--el-text-color-regular);
  font-weight: 500;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
