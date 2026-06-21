<template>
  <div class="folder-tree-view">
    <!-- 顶部搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索文件夹名称..."
        clearable
        :prefix-icon="Search"
        @input="handleSearchDebounced"
      >
        <template #append>
          <el-checkbox v-model="searchOnlyFavorites">仅收藏</el-checkbox>
        </template>
      </el-input>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <el-button :icon="Refresh" @click="refreshTree">刷新</el-button>
      <el-button :icon="FolderAdd" type="primary" @click="handleCreateRoot" v-if="isSuperAdmin">
        创建根文件夹
      </el-button>
      <el-button :icon="Star" @click="showFavoritesOnly = !showFavoritesOnly">
        {{ showFavoritesOnly ? '显示全部' : '仅显示收藏' }}
      </el-button>
    </div>

    <!-- 文件夹树 -->
    <div class="tree-container" v-loading="loading">
      <el-tree
        ref="treeRef"
        :data="treeData"
        :props="treeProps"
        :load="loadNode"
        lazy
        node-key="id"
        :highlight-current="true"
        :expand-on-click-node="false"
        @node-click="handleNodeClick"
        @node-contextmenu="handleContextMenu"
      >
        <template #default="{ node, data }">
          <div class="tree-node-content">
            <el-icon :size="18">
              <component :is="data.isOwner ? Crown : data.isManager ? Star : Folder" />
            </el-icon>
            <span class="node-label" :class="{ 'font-bold': data.hasFullPermission }">
              {{ data.name }}
            </span>
            <el-tag v-if="data.level === 0" size="small" type="warning">根级</el-tag>
            <el-icon v-if="data.isFavorite" :size="14" color="#f59e0b">
              <StarFilled />
            </el-icon>
          </div>
        </template>
      </el-tree>

      <el-empty v-if="!loading && treeData.length === 0" description="暂无文件夹" />
    </div>

    <!-- 右键菜单 -->
    <el-dropdown
      ref="contextMenuRef"
      trigger="contextmenu"
      :teleported="false"
      @command="handleContextMenuCommand"
    >
      <span style="position: fixed; pointer-events: none"></span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            v-if="contextMenuData.permissions?.canCreateChild"
            command="create"
            :icon="FolderAdd"
          >
            创建子文件夹
          </el-dropdown-item>
          <el-dropdown-item
            v-if="contextMenuData.permissions?.canRename"
            command="rename"
            :icon="Edit"
          >
            重命名
          </el-dropdown-item>
          <el-dropdown-item
            v-if="contextMenuData.permissions?.canEdit"
            command="edit"
            :icon="Edit"
          >
            编辑属性
          </el-dropdown-item>
          <el-dropdown-item
            v-if="contextMenuData.permissions?.canMove"
            command="move"
            :icon="Right"
          >
            移动
          </el-dropdown-item>
          <el-dropdown-item
            v-if="contextMenuData.permissions?.canCopy"
            command="copy"
            :icon="CopyDocument"
          >
            复制
          </el-dropdown-item>
          <el-dropdown-item divided />
          <el-dropdown-item
            v-if="contextMenuData.permissions?.canFavorite"
            :command="contextMenuData.node?.isFavorite ? 'unfavorite' : 'favorite'"
            :icon="contextMenuData.node?.isFavorite ? Star : StarFilled"
          >
            {{ contextMenuData.node?.isFavorite ? '取消收藏' : '收藏' }}
          </el-dropdown-item>
          <el-dropdown-item divided />
          <el-dropdown-item
            v-if="contextMenuData.permissions?.isManager || contextMenuData.permissions?.isSuperAdmin"
            command="grant"
            :icon="Key"
          >
            权限管理
          </el-dropdown-item>
          <el-dropdown-item
            v-if="contextMenuData.permissions?.isManager || contextMenuData.permissions?.isSuperAdmin"
            command="manager"
            :icon="UserFilled"
          >
            管理员设置
          </el-dropdown-item>
          <el-dropdown-item divided />
          <el-dropdown-item
            v-if="contextMenuData.permissions?.canDelete"
            command="delete"
            :icon="Delete"
          >
            删除
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <!-- 对话框组件 -->
    <FolderCreateDialog
      v-model="dialogs.create.visible"
      :parent-id="dialogs.create.parentId"
      :parent-name="dialogs.create.parentName"
      @success="handleDialogSuccess"
    />

    <FolderRenameDialog
      v-model="dialogs.rename.visible"
      :folder-id="dialogs.rename.folderId"
      :old-name="dialogs.rename.oldName"
      @success="handleDialogSuccess"
    />

    <FolderEditDialog
      v-model="dialogs.edit.visible"
      :folder-id="dialogs.edit.folderId"
      @success="handleDialogSuccess"
    />

    <FolderMoveDialog
      v-model="dialogs.move.visible"
      :folder-id="dialogs.move.folderId"
      :folder-name="dialogs.move.folderName"
      @success="handleDialogSuccess"
    />

    <FolderCopyDialog
      v-model="dialogs.copy.visible"
      :folder-id="dialogs.copy.folderId"
      :folder-name="dialogs.copy.folderName"
      @success="handleDialogSuccess"
    />

    <FolderDeleteDialog
      v-model="dialogs.delete.visible"
      ref="deleteDialogRef"
      @success="handleDialogSuccess"
    />

    <FolderGrantDialog
      v-model="dialogs.grant.visible"
      :folder-id="dialogs.grant.folderId"
      :folder-name="dialogs.grant.folderName"
    />

    <FolderManagerDialog
      v-model="dialogs.manager.visible"
      :folder-id="dialogs.manager.folderId"
      :folder-name="dialogs.manager.folderName"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Search,
  Refresh,
  FolderAdd,
  Star,
  StarFilled,
  Folder,
  Crown,
  Edit,
  Right,
  CopyDocument,
  Key,
  UserFilled,
  Delete
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { debounce } from 'lodash-es'
import {
  getFolderTreeRootApi,
  getFolderChildrenApi,
  getFolderPermissionsMeApi,
  searchFoldersApi,
  favoriteFolderApi,
  unfavoriteFolderApi,
  getMyFavoriteFoldersApi
} from '@/api/folder'
import type { FolderTreeNode, FolderPermissions } from '@/types/folder'
import FolderCreateDialog from '@/components/FolderCreateDialog.vue'
import FolderRenameDialog from '@/components/FolderRenameDialog.vue'
import FolderEditDialog from '@/components/FolderEditDialog.vue'
import FolderMoveDialog from '@/components/FolderMoveDialog.vue'
import FolderCopyDialog from '@/components/FolderCopyDialog.vue'
import FolderDeleteDialog from '@/components/FolderDeleteDialog.vue'
import FolderGrantDialog from '@/components/FolderGrantDialog.vue'
import FolderManagerDialog from '@/components/FolderManagerDialog.vue'

const authStore = useAuthStore()
const isSuperAdmin = computed(() => authStore.isSuperAdmin)

const treeRef = ref()
const contextMenuRef = ref()
const deleteDialogRef = ref()
const loading = ref(false)
const treeData = ref<FolderTreeNode[]>([])
const searchKeyword = ref('')
const searchOnlyFavorites = ref(false)
const showFavoritesOnly = ref(false)

const treeProps = {
  label: 'name',
  children: 'children',
  isLeaf: (data: FolderTreeNode) => !data.hasChildren
}

interface ContextMenuData {
  node: FolderTreeNode | null
  permissions: FolderPermissions | null
}

const contextMenuData = reactive<ContextMenuData>({
  node: null,
  permissions: null
})

const dialogs = reactive({
  create: { visible: false, parentId: '', parentName: '' },
  rename: { visible: false, folderId: '', oldName: '' },
  edit: { visible: false, folderId: '' },
  move: { visible: false, folderId: '', folderName: '' },
  copy: { visible: false, folderId: '', folderName: '' },
  delete: { visible: false },
  grant: { visible: false, folderId: '', folderName: '' },
  manager: { visible: false, folderId: '', folderName: '' }
})

onMounted(() => {
  loadRootFolders()
})

// 加载根文件夹
const loadRootFolders = async () => {
  loading.value = true
  try {
    const res = await getFolderTreeRootApi()
    treeData.value = await enrichNodesWithPermissions(res.data)
  } catch (error) {
    ElMessage.error('加载文件夹失败')
  } finally {
    loading.value = false
  }
}

// 懒加载子节点
const loadNode = async (node: any, resolve: any) => {
  if (node.level === 0) {
    resolve(treeData.value)
  } else {
    try {
      const res = await getFolderChildrenApi(node.data.id)
      const enrichedChildren = await enrichNodesWithPermissions(res.data)
      resolve(enrichedChildren)
    } catch (error) {
      resolve([])
    }
  }
}

// 为节点增强权限信息
const enrichNodesWithPermissions = async (nodes: FolderTreeNode[]): Promise<FolderTreeNode[]> => {
  const enriched = await Promise.all(
    nodes.map(async (node) => {
      try {
        const permsRes = await getFolderPermissionsMeApi(node.id)
        const perms = permsRes.data
        return {
          ...node,
          isOwner: perms.isOwner,
          isManager: perms.isManager,
          hasFullPermission: perms.isOwner || perms.isManager || perms.isSuperAdmin,
          isFavorite: false
        }
      } catch {
        return node
      }
    })
  )
  return enriched
}

// 刷新树
const refreshTree = () => {
  treeData.value = []
  loadRootFolders()
}

// 节点点击
const handleNodeClick = (data: FolderTreeNode) => {
  console.log('Clicked folder:', data)
}

// 右键菜单
const handleContextMenu = async (event: MouseEvent, data: FolderTreeNode) => {
  event.preventDefault()

  try {
    const permsRes = await getFolderPermissionsMeApi(data.id)
    contextMenuData.node = data
    contextMenuData.permissions = permsRes.data
  } catch (error) {
    ElMessage.error('加载权限失败')
  }
}

// 右键菜单命令处理
const handleContextMenuCommand = (command: string) => {
  const node = contextMenuData.node
  if (!node) return

  switch (command) {
    case 'create':
      dialogs.create.parentId = node.id
      dialogs.create.parentName = node.name
      dialogs.create.visible = true
      break
    case 'rename':
      dialogs.rename.folderId = node.id
      dialogs.rename.oldName = node.name
      dialogs.rename.visible = true
      break
    case 'edit':
      dialogs.edit.folderId = node.id
      dialogs.edit.visible = true
      break
    case 'move':
      dialogs.move.folderId = node.id
      dialogs.move.folderName = node.name
      dialogs.move.visible = true
      break
    case 'copy':
      dialogs.copy.folderId = node.id
      dialogs.copy.folderName = node.name
      dialogs.copy.visible = true
      break
    case 'delete':
      deleteDialogRef.value?.openSingle(node.id, node.name, node.hasChildren)
      break
    case 'favorite':
      handleFavorite(node.id)
      break
    case 'unfavorite':
      handleUnfavorite(node.id)
      break
    case 'grant':
      dialogs.grant.folderId = node.id
      dialogs.grant.folderName = node.name
      dialogs.grant.visible = true
      break
    case 'manager':
      dialogs.manager.folderId = node.id
      dialogs.manager.folderName = node.name
      dialogs.manager.visible = true
      break
  }
}

// 创建根文件夹
const handleCreateRoot = () => {
  dialogs.create.parentId = ''
  dialogs.create.parentName = '根目录'
  dialogs.create.visible = true
}

// 收藏/取消收藏
const handleFavorite = async (folderId: string) => {
  try {
    await favoriteFolderApi(folderId)
    ElMessage.success('收藏成功')
    refreshTree()
  } catch (error) {
    // 错误已由拦截器处理
  }
}

const handleUnfavorite = async (folderId: string) => {
  try {
    await unfavoriteFolderApi(folderId)
    ElMessage.success('已取消收藏')
    refreshTree()
  } catch (error) {
    // 错误已由拦截器处理
  }
}

// 搜索文件夹
const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    loadRootFolders()
    return
  }

  loading.value = true
  try {
    const res = await searchFoldersApi({
      keyword: searchKeyword.value,
      recursive: true,
      onlyFavorites: searchOnlyFavorites.value
    })
    treeData.value = await enrichNodesWithPermissions(res.data)
  } catch (error) {
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}

const handleSearchDebounced = debounce(handleSearch, 500)

// 对话框成功回调
const handleDialogSuccess = () => {
  refreshTree()
}
</script>

<style scoped>
.folder-tree-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
  background-color: var(--el-bg-color);
}

.search-bar {
  margin-bottom: 16px;
}

.toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.tree-container {
  flex: 1;
  overflow-y: auto;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  padding: 12px;
  background-color: var(--el-fill-color-blank);
}

.tree-node-content {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.node-label {
  flex: 1;
  font-size: 14px;
}

.font-bold {
  font-weight: 600;
  color: var(--el-color-primary);
}
</style>
