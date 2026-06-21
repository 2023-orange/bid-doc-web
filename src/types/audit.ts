export interface AuditLog {
  id: string
  moduleCode?: string
  bizType?: string
  bizId?: string
  operationType?: string
  operatorUserId?: string
  operatorDeptId?: string
  requestId?: string
  operationTime?: string
  beforeData?: string
  afterData?: string
  extraData?: string
  createdAt?: string
  createdBy?: string
}

export interface AuditLogQuery {
  moduleCode?: string
  bizType?: string
  bizId?: string
  operationType?: string
  operatorUserId?: string
  operatorDeptId?: string
  startTime?: string
  endTime?: string
  page?: number
  size?: number
}
