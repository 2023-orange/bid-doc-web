export interface ApprovalSubmitReq {
  comment?: string
}

export interface ApprovalSubmitResp {
  instanceId: string
}

export interface ApprovalTask {
  taskId: string
  instanceId: string
  documentId?: string
  documentName?: string
  documentNo?: string
  versionNo?: number
  bizModule?: string
  bizId?: string
  bizType?: string
  businessTitle?: string
  projectName?: string
  checklistItemName?: string
  definitionName?: string
  nodeName?: string
  submitterUserId?: string
  submitterName?: string
  approverUserId?: string
  approverName?: string
  handlerUserId?: string
  handlerName?: string
  actionComment?: string
  instanceStatus?: string
  instanceStatusName?: string
  status?: string
  comment?: string
  createdAt?: string
  handledAt?: string
}

export interface ApprovalTaskQuery {
  status?: string
}

export interface ApprovalHandleReq {
  comment?: string
}

export interface ApprovalTransferReq {
  targetUserId: string
  comment?: string
}

export interface ApprovalAddSignReq {
  assigneeUserId: string
  comment?: string
}

export interface ApprovalTerminateReq {
  reason: string
}

export interface ApprovalHistoryItem {
  instanceId: string
  documentId?: string
  versionNo?: number
  definitionName?: string
  nodeName?: string
  actionType?: string
  actionComment?: string
  actionTime?: string
  handlerUserId?: string
  bizModule?: string
  bizId?: string
  bizType?: string
  submitterUserId?: string
  instanceStatus?: string
  submitComment?: string
  submittedAt?: string
  completedAt?: string
  taskId?: string
  approverUserId?: string
  taskStatus?: string
  taskComment?: string
  handledAt?: string
}
