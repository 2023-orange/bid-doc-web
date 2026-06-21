import request from './request'
import type {
  FolderCreateReq,
  FolderRenameReq,
  FolderUpdateReq,
  FolderTreeNode,
  FolderDetail,
  FolderMoveReq,
  FolderCopyReq,
  FolderBatchDeleteReq,
  FolderPermissionResp,
  FolderFavorite
} from '@/types/folder'

/**
 * 创建文件夹
 */
export const createFolderApi = (data: FolderCreateReq): Promise<{ id: string }> => {
  return request.post('/v1/folders', data)
}

/**
 * 查询文件夹详情
 */
export const getFolderDetailApi = (id: string): Promise<FolderDetail> => {
  return request.get(`/v1/folders/${id}`)
}

/**
 * 重命名文件夹
 */
export const renameFolderApi = (id: string, data: FolderRenameReq): Promise<void> => {
  return request.patch(`/v1/folders/${id}/name`, data)
}

/**
 * 更新文件夹信息
 */
export const updateFolderApi = (id: string, data: FolderUpdateReq): Promise<void> => {
  return request.put(`/v1/folders/${id}`, data)
}

/**
 * 查询子节点
 * parentId 为空则返回根级节点
 */
export const getFolderChildrenApi = (parentId?: string): Promise<FolderTreeNode[]> => {
  return request.get('/v1/folders/children', {
    params: { parentId: parentId || '' }
  })
}

/**
 * 查询根级树
 */
export const getFolderTreeRootApi = (): Promise<FolderTreeNode[]> => {
  return request.get('/v1/folders/tree/root')
}

/**
 * 查询当前用户对文件夹的权限
 */
export const getFolderPermissionsApi = (id: string): Promise<FolderPermissionResp> => {
  return request.get(`/v1/folders/${id}/permissions/me`)
}

/**
 * 搜索文件夹
 */
export const searchFoldersApi = (params: {
  keyword: string
  parentId?: string
  includeDeleted?: boolean
}): Promise<FolderTreeNode[]> => {
  return request.get('/v1/folders/search', { params })
}

/**
 * 删除文件夹（级联软删除）
 */
export const deleteFolderApi = (id: string): Promise<void> => {
  return request.delete(`/v1/folders/${id}`)
}

/**
 * 批量删除文件夹
 */
export const batchDeleteFoldersApi = (data: FolderBatchDeleteReq): Promise<void> => {
  return request.delete('/v1/folders/batch', { data })
}

/**
 * 移动文件夹
 */
export const moveFolderApi = (id: string, data: FolderMoveReq): Promise<void> => {
  return request.patch(`/v1/folders/${id}/move`, data)
}

/**
 * 复制文件夹
 */
export const copyFolderApi = (id: string, data: FolderCopyReq): Promise<{ id: string }> => {
  return request.post(`/v1/folders/${id}/copy`, data)
}

/**
 * 收藏文件夹
 */
export const favoriteFolderApi = (folderId: string): Promise<void> => {
  return request.post('/v1/folder-favorites', { folderId })
}

/**
 * 取消收藏文件夹
 */
export const unfavoriteFolderApi = (folderId: string): Promise<void> => {
  return request.delete(`/v1/folder-favorites/${folderId}`)
}

/**
 * 获取我的收藏文件夹列表
 */
export const getMyFavoriteFoldersApi = (): Promise<FolderFavorite[]> => {
  return request.get('/v1/folder-favorites/my')
}

/**
 * 获取当前用户对指定文件夹的权限
 */
export const getFolderPermissionsMeApi = (folderId: string): Promise<FolderPermissionResp> => {
  return request.get(`/v1/folders/${folderId}/permissions/me`)
}

// 导出别名供其他组件使用
export const getFolderTreeRoot = getFolderTreeRootApi
export const getFolderChildren = getFolderChildrenApi
