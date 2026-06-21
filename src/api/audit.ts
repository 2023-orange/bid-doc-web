import request from './request'
import type { PageResponse } from '@/types/api'
import type { AuditLog, AuditLogQuery } from '@/types/audit'

export const getAuditLogsApi = (params: AuditLogQuery): Promise<PageResponse<AuditLog>> => {
  return request.get('/v1/audit/logs', { params }) as Promise<PageResponse<AuditLog>>
}
