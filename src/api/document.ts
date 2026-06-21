import request from './request'
import type {
  DocumentDetail,
  DocumentListItem,
  DocumentUploadResp,
  DocumentVersion,
  DocumentSearchParams,
  DocumentSearchHistoryItem,
  DocumentHotSearchItem,
  DocumentStorageStats,
  DocumentTypeStats,
  DocumentPopularItem,
  DocumentMetadataReq,
  BindableDocumentQuery,
  DocumentUseGrant,
  DocumentUseGrantReq,
  DocumentUseGrantResp
} from '@/types/document'
import type { PageResponse } from '@/types/api'
import type { ApprovalHistoryItem, ApprovalSubmitReq, ApprovalSubmitResp } from '@/types/approval'

export const uploadDocument = (
  folderId: string,
  formData: FormData,
  onUploadProgress?: (progressEvent: any) => void
): Promise<DocumentUploadResp> => {
  return request.post(`/v1/folders/${folderId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress
  }) as Promise<DocumentUploadResp>
}

export const getDocumentDetail = (id: string): Promise<DocumentDetail> => {
  return request.get(`/v1/documents/${id}`) as Promise<DocumentDetail>
}

export const updateDocumentMetadata = (id: string, data: DocumentMetadataReq): Promise<void> => {
  return request.put(`/v1/documents/${id}/metadata`, data) as Promise<void>
}

export const submitDocumentStatusApproval = (id: string): Promise<void> => {
  return request.post(`/v1/documents/${id}/submit-approval`) as Promise<void>
}

export const voidDocument = (id: string, reason?: string): Promise<void> => {
  return request.post(`/v1/documents/${id}/void`, undefined, {
    params: { reason }
  }) as Promise<void>
}

export const restoreDocument = (id: string): Promise<void> => {
  return request.post(`/v1/documents/${id}/restore`) as Promise<void>
}

export const getDocumentList = (
  folderId: string,
  params?: {
    page?: number
    size?: number
    sort?: 'createdAt' | 'name' | 'size'
    order?: 'asc' | 'desc'
  }
): Promise<PageResponse<DocumentListItem>> => {
  return request.get(`/v1/folders/${folderId}/documents`, {
    params
  }) as Promise<PageResponse<DocumentListItem>>
}

export const deleteDocument = (id: string): Promise<void> => {
  return request.delete(`/v1/documents/${id}`) as Promise<void>
}

export const uploadVersion = (documentId: string, formData: FormData): Promise<DocumentVersion> => {
  return request.post(`/v1/documents/${documentId}/versions`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }) as Promise<DocumentVersion>
}

export const getVersionList = (documentId: string): Promise<DocumentVersion[]> => {
  return request.get(`/v1/documents/${documentId}/versions`) as Promise<DocumentVersion[]>
}

export const downloadDocument = (documentId: string): Promise<any> => {
  return request.get(`/v1/documents/${documentId}/download`, {
    responseType: 'blob'
  })
}

export const downloadVersion = (documentId: string, versionNo: number): Promise<any> => {
  return request.get(`/v1/documents/${documentId}/versions/${versionNo}/download`, {
    responseType: 'blob'
  })
}

export const previewDocument = (documentId: string): Promise<any> => {
  return request.get(`/v1/documents/${documentId}/preview`, {
    responseType: 'blob'
  })
}

export const previewVersion = (documentId: string, versionNo: number): Promise<any> => {
  return request.get(`/v1/documents/${documentId}/versions/${versionNo}/preview`, {
    responseType: 'blob'
  })
}

export const createDocumentUseGrant = (
  documentId: string,
  data: DocumentUseGrantReq
): Promise<DocumentUseGrantResp> => {
  return request.post(`/v1/documents/${documentId}/use-grants`, data) as Promise<DocumentUseGrantResp>
}

export const revokeDocumentUseGrant = (documentId: string, grantId: string): Promise<void> => {
  return request.delete(`/v1/documents/${documentId}/use-grants/${grantId}`) as Promise<void>
}

export const getDocumentUseGrants = (documentId: string): Promise<DocumentUseGrant[]> => {
  return request.get(`/v1/documents/${documentId}/use-grants`) as Promise<DocumentUseGrant[]>
}

export const searchDocuments = (params: DocumentSearchParams): Promise<PageResponse<DocumentListItem>> => {
  return request.get('/v1/documents/search', { params }) as Promise<PageResponse<DocumentListItem>>
}

export const getBindableDocuments = (
  params: BindableDocumentQuery
): Promise<PageResponse<DocumentListItem>> => {
  return request.get('/v1/documents/bindable', { params }) as Promise<PageResponse<DocumentListItem>>
}

export const getSearchHistory = (limit?: number): Promise<DocumentSearchHistoryItem[]> => {
  return request.get('/v1/documents/search/history', {
    params: { limit }
  }) as Promise<DocumentSearchHistoryItem[]>
}

export const clearSearchHistory = (): Promise<void> => {
  return request.delete('/v1/documents/search/history') as Promise<void>
}

export const getHotSearch = (limit?: number, days?: number): Promise<DocumentHotSearchItem[]> => {
  return request.get('/v1/documents/search/hot', {
    params: { limit, days }
  }) as Promise<DocumentHotSearchItem[]>
}

export const getStorageStats = (): Promise<DocumentStorageStats> => {
  return request.get('/v1/documents/stats/storage') as Promise<DocumentStorageStats>
}

export const getTypeStats = (limit?: number): Promise<DocumentTypeStats[]> => {
  return request.get('/v1/documents/stats/types', {
    params: { limit }
  }) as Promise<DocumentTypeStats[]>
}

export const getPopularDocuments = (limit?: number, days?: number): Promise<DocumentPopularItem[]> => {
  return request.get('/v1/documents/stats/popular', {
    params: { limit, days }
  }) as Promise<DocumentPopularItem[]>
}

export const submitDocumentApproval = (
  id: string,
  data?: ApprovalSubmitReq
): Promise<ApprovalSubmitResp> => {
  return request.post(`/v1/documents/${id}/approval/submit`, data || {}) as Promise<ApprovalSubmitResp>
}

export const submitDocumentVersionApproval = (
  id: string,
  versionNo: number,
  data?: ApprovalSubmitReq
): Promise<ApprovalSubmitResp> => {
  return request.post(`/v1/documents/${id}/versions/${versionNo}/approval/submit`, data || {}) as Promise<ApprovalSubmitResp>
}

export const getDocumentApprovalHistory = (id: string): Promise<ApprovalHistoryItem[]> => {
  return request.get(`/v1/documents/${id}/approval/history`) as Promise<ApprovalHistoryItem[]>
}

