import request from './request'
import type { PageResponse } from '@/types/api'
import type {
  WorkflowDefinition,
  WorkflowDefinitionQuery,
  WorkflowDefinitionReq,
  WorkflowIdResp,
  WorkflowNodeReq
} from '@/types/workflow'

export const createWorkflowDefinitionApi = (data: WorkflowDefinitionReq): Promise<WorkflowIdResp> => {
  return request.post('/v1/workflow/definitions', data) as Promise<WorkflowIdResp>
}

export const updateWorkflowDefinitionApi = (id: string, data: WorkflowDefinitionReq): Promise<void> => {
  return request.put(`/v1/workflow/definitions/${id}`, data) as Promise<void>
}

export const getWorkflowDefinitionApi = (id: string): Promise<WorkflowDefinition> => {
  return request.get(`/v1/workflow/definitions/${id}`) as Promise<WorkflowDefinition>
}

export const getWorkflowDefinitionsApi = (
  params: WorkflowDefinitionQuery
): Promise<PageResponse<WorkflowDefinition>> => {
  return request.get('/v1/workflow/definitions', { params }) as Promise<PageResponse<WorkflowDefinition>>
}

export const enableWorkflowDefinitionApi = (id: string): Promise<void> => {
  return request.post(`/v1/workflow/definitions/${id}/enable`) as Promise<void>
}

export const disableWorkflowDefinitionApi = (id: string): Promise<void> => {
  return request.post(`/v1/workflow/definitions/${id}/disable`) as Promise<void>
}

export const createWorkflowNodeApi = (definitionId: string, data: WorkflowNodeReq): Promise<WorkflowIdResp> => {
  return request.post(`/v1/workflow/definitions/${definitionId}/nodes`, data) as Promise<WorkflowIdResp>
}

export const updateWorkflowNodeApi = (
  definitionId: string,
  nodeId: string,
  data: WorkflowNodeReq
): Promise<void> => {
  return request.put(`/v1/workflow/definitions/${definitionId}/nodes/${nodeId}`, data) as Promise<void>
}

export const deleteWorkflowNodeApi = (definitionId: string, nodeId: string): Promise<void> => {
  return request.delete(`/v1/workflow/definitions/${definitionId}/nodes/${nodeId}`) as Promise<void>
}
