import request from './request'
import type { PageResponse } from '@/types/api'
import type {
  ChecklistTemplate,
  ChecklistTemplateItem,
  ChecklistTemplateItemReq,
  ChecklistTemplateQuery,
  ChecklistTemplateReq
} from '@/types/checklist'

export const createChecklistTemplateApi = (data: ChecklistTemplateReq): Promise<ChecklistTemplate> => {
  return request.post('/v1/checklist-templates', data) as Promise<ChecklistTemplate>
}

export const updateChecklistTemplateApi = (id: string, data: ChecklistTemplateReq): Promise<void> => {
  return request.put(`/v1/checklist-templates/${id}`, data) as Promise<void>
}

export const getChecklistTemplateDetailApi = (id: string): Promise<ChecklistTemplate> => {
  return request.get(`/v1/checklist-templates/${id}`) as Promise<ChecklistTemplate>
}

export const getChecklistTemplatesApi = (
  params: ChecklistTemplateQuery
): Promise<PageResponse<ChecklistTemplate>> => {
  return request.get('/v1/checklist-templates', { params }) as Promise<PageResponse<ChecklistTemplate>>
}

export const deleteChecklistTemplateApi = (id: string): Promise<void> => {
  return request.delete(`/v1/checklist-templates/${id}`) as Promise<void>
}

export const createChecklistTemplateItemApi = (
  id: string,
  data: ChecklistTemplateItemReq
): Promise<ChecklistTemplateItem> => {
  return request.post(`/v1/checklist-templates/${id}/items`, data) as Promise<ChecklistTemplateItem>
}

export const updateChecklistTemplateItemApi = (
  id: string,
  itemId: string,
  data: ChecklistTemplateItemReq
): Promise<void> => {
  return request.put(`/v1/checklist-templates/${id}/items/${itemId}`, data) as Promise<void>
}

export const deleteChecklistTemplateItemApi = (id: string, itemId: string): Promise<void> => {
  return request.delete(`/v1/checklist-templates/${id}/items/${itemId}`) as Promise<void>
}
