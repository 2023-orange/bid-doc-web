import request from './request'
import type {
  ApprovalAddSignReq,
  ApprovalHandleReq,
  ApprovalHistoryItem,
  ApprovalSubmitReq,
  ApprovalSubmitResp,
  ApprovalTask,
  ApprovalTaskQuery,
  ApprovalTerminateReq,
  ApprovalTransferReq
} from '@/types/approval'

export const submitChecklistItemApprovalApi = (
  projectId: string,
  itemId: string,
  data?: ApprovalSubmitReq
): Promise<ApprovalSubmitResp> => {
  return request.post(`/v1/projects/${projectId}/checklist/items/${itemId}/approval/submit`, data || {}) as Promise<ApprovalSubmitResp>
}

export const getApprovalTasksApi = (params: ApprovalTaskQuery): Promise<ApprovalTask[]> => {
  return request.get('/v1/approvals/tasks', { params }) as Promise<ApprovalTask[]>
}

export const approveTaskApi = (id: string, data?: ApprovalHandleReq): Promise<void> => {
  return request.post(`/v1/approvals/${id}/approve`, data || {}) as Promise<void>
}

export const rejectTaskApi = (id: string, data?: ApprovalHandleReq): Promise<void> => {
  return request.post(`/v1/approvals/${id}/reject`, data || {}) as Promise<void>
}

export const withdrawApprovalApi = (id: string, data?: ApprovalHandleReq): Promise<void> => {
  return request.post(`/v1/approvals/${id}/withdraw`, data || {}) as Promise<void>
}

export const transferApprovalTaskApi = (taskId: string, data: ApprovalTransferReq): Promise<void> => {
  return request.post(`/v1/approvals/tasks/${taskId}/transfer`, data) as Promise<void>
}

export const addSignApprovalTaskApi = (taskId: string, data: ApprovalAddSignReq): Promise<void> => {
  return request.post(`/v1/approvals/tasks/${taskId}/add-sign`, data) as Promise<void>
}

export const terminateApprovalApi = (id: string, data: ApprovalTerminateReq): Promise<void> => {
  return request.post(`/v1/approvals/${id}/terminate`, data) as Promise<void>
}

export const getProjectApprovalHistoryApi = (projectId: string): Promise<ApprovalHistoryItem[]> => {
  return request.get(`/v1/projects/${projectId}/approval/history`) as Promise<ApprovalHistoryItem[]>
}
