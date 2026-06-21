import request from './request'
import type { DocumentTagBindReq, Tag, TagCreateReq } from '@/types/tag'

export const getTagsApi = (): Promise<Tag[]> => {
  return request.get('/v1/tags') as Promise<Tag[]>
}

export const createTagApi = (data: TagCreateReq): Promise<Tag> => {
  return request.post('/v1/tags', data) as Promise<Tag>
}

export const deleteTagApi = (id: string): Promise<void> => {
  return request.delete(`/v1/tags/${id}`) as Promise<void>
}

export const bindDocumentTagsApi = (id: string, data: DocumentTagBindReq): Promise<void> => {
  return request.put(`/v1/documents/${id}/tags`, data) as Promise<void>
}

export const getDocumentTagsApi = (id: string): Promise<Tag[]> => {
  return request.get(`/v1/documents/${id}/tags`) as Promise<Tag[]>
}
