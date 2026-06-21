import request from './request'
import type { PageResponse } from '@/types/api'
import type { AuditLog, AuditLogQuery } from '@/types/audit'

export const getAuditLogsApi = (params: AuditLogQuery): Promise<PageResponse<AuditLog>> => {
  return request.get('/v1/audit/logs', { params }) as Promise<PageResponse<AuditLog>>
}

export const getAuditLogDetailApi = (id: string): Promise<AuditLog> => {
  return request.get(`/v1/audit/logs/${id}`) as Promise<AuditLog>
}

export const getAuditTimelineApi = (params: {
  bizType?: string
  bizId?: string
  relatedBizType?: string
  relatedBizId?: string
}): Promise<AuditLog[]> => {
  return request.get('/v1/audit/timeline', { params }) as Promise<AuditLog[]>
}
