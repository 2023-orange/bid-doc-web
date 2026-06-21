import request from './request'
import type { FolderFavorite } from '@/types/folder'

export const getFolderFavoritesApi = (): Promise<FolderFavorite[]> => {
  return request.get('/v1/folders/favorites') as Promise<FolderFavorite[]>
}

export const favoriteFolderApi = (folderId: string): Promise<void> => {
  return request.post(`/v1/folders/${folderId}/favorite`) as Promise<void>
}

export const unfavoriteFolderApi = (folderId: string): Promise<void> => {
  return request.delete(`/v1/folders/${folderId}/favorite`) as Promise<void>
}
