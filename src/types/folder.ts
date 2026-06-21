/**
 * 文件夹收藏
 */
export interface FolderFavorite {
  id: string
  userId: string
  folderId: string
  folderName: string
  createdAt: string
}

/**
 * 文件夹创建请求
 */
export interface FolderCreateReq {
  parentId?: string | null
  name: string
  remark?: string | null
}

/**
 * 文件夹重命名请求
 */
export interface FolderRenameReq {
  name: string
}

/**
 * 文件夹更新请求
 */
export interface FolderUpdateReq {
  remark?: string | null
  status?: number
  inheritPermission?: boolean
  sortNo?: number
}

/**
 * 文件夹移动请求
 */
export interface FolderMoveReq {
  targetParentId: string
}

/**
 * 文件夹复制请求
 */
export interface FolderCopyReq {
  targetParentId: string
  targetName?: string | null
}

/**
 * 批量删除文件夹请求
 */
export interface FolderBatchDeleteReq {
  folderIds: string[]
}

/**
 * 文件夹树节点
 */
export interface FolderTreeNode {
  id: string
  parentId: string
  name: string
  level: number
  sortNo: number
  hasChildren: boolean
  isFavorite?: boolean
  createdAt: string
}

/**
 * 文件夹详情
 */
export interface FolderDetail {
  id: string
  parentId: string
  name: string
  ancestorIds: string
  level: number
  sortNo: number
  ownerDeptId?: string | null
  ownerUserId?: string | null
  inheritPermission: boolean
  status: number
  remark?: string | null
  createdAt: string
  createdBy?: string | null
  updatedAt: string
  updatedBy?: string | null
}

/**
 * 文件夹权限响应
 */
export interface FolderPermissionResp {
  folderId: string
  folderName: string
  permissionCodes: string[]
  isOwner: boolean
  isFolderAdmin: boolean
  canView: boolean
  canCreate: boolean
  canEdit: boolean
  canRename: boolean
  canDelete: boolean
  canMove: boolean
  canCopy: boolean
  canGrant: boolean
  canManagerSet: boolean
  canFavorite: boolean
  canAuditView: boolean
}
