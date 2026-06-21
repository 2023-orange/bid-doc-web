import request from './request'
import type {
  ChecklistBindDocumentReq,
  ChecklistOwnerReq,
  ProjectChecklistItem
} from '@/types/checklist'

export const generateProjectChecklistApi = (projectId: string, templateId: string): Promise<void> => {
  return request.post(`/v1/projects/${projectId}/checklist/generate`, undefined, {
    params: { templateId }
  }) as Promise<void>
}

export const getProjectChecklistApi = (projectId: string): Promise<ProjectChecklistItem[]> => {
  return request.get(`/v1/projects/${projectId}/checklist`) as Promise<ProjectChecklistItem[]>
}

export const updateChecklistItemOwnerApi = (
  projectId: string,
  itemId: string,
  data: ChecklistOwnerReq
): Promise<void> => {
  return request.patch(`/v1/projects/${projectId}/checklist/items/${itemId}/owner`, data) as Promise<void>
}

export const bindChecklistItemDocumentApi = (
  projectId: string,
  itemId: string,
  data: ChecklistBindDocumentReq
): Promise<void> => {
  return request.post(`/v1/projects/${projectId}/checklist/items/${itemId}/documents`, data) as Promise<void>
}

export const unbindChecklistItemDocumentApi = (
  projectId: string,
  itemId: string,
  documentId: string
): Promise<void> => {
  return request.delete(`/v1/projects/${projectId}/checklist/items/${itemId}/documents/${documentId}`) as Promise<void>
}
