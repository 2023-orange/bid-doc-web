import request from './request'
import type { DashboardStats } from '@/types/dashboard'

/**
 * 获取仪表盘统计数据
 */
export const getDashboardStatsApi = (): Promise<DashboardStats> => {
  return request.get('/v1/dashboard/stats')
}
