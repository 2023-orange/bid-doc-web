import request from './request'
import type { Result } from '@/types/api'
import type {
  FolderGrant, FolderGrantCreateReq,
  FolderManager, FolderManagerCreateReq
} from '@/types/folderPermission'

// ============ 授权管理 ============

/**
 * 查询文件夹授权列表
 */
export const getFolderGrantsApi = (folderId: string): Promise<Result<FolderGrant[]>> => {
  return request.get(`/v1/folders/${folderId}/grants`)
}

/**
 * 新增文件夹授权
 */
export const createFolderGrantApi = (
  folderId: string,
  data: FolderGrantCreateReq
): Promise<Result<null>> => {
  return request.post(`/v1/folders/${folderId}/grants`, data)
}

/**
 * 删除文件夹授权
 */
export const deleteFolderGrantApi = (folderId: string, grantId: string): Promise<Result<null>> => {
  return request.delete(`/v1/folders/${folderId}/grants/${grantId}`)
}

// ============ 管理员管理 ============

/**
 * 查询文件夹管理员列表
 */
export const getFolderManagersApi = (folderId: string): Promise<Result<FolderManager[]>> => {
  return request.get(`/v1/folders/${folderId}/managers`)
}

/**
 * 新增文件夹管理员
 */
export const createFolderManagerApi = (
  folderId: string,
  data: FolderManagerCreateReq
): Promise<Result<null>> => {
  return request.post(`/v1/folders/${folderId}/managers`, data)
}

/**
 * 删除文件夹管理员
 */
export const deleteFolderManagerApi = (folderId: string, managerId: string): Promise<Result<null>> => {
  return request.delete(`/v1/folders/${folderId}/managers/${managerId}`)
}
