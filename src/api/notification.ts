import request from './request'
import type { PageResponse } from '@/types/api'
import type { NotificationItem, NotificationQuery, NotificationUnreadCount } from '@/types/notification'

export const getNotificationsApi = (params: NotificationQuery): Promise<PageResponse<NotificationItem>> => {
  return request.get('/v1/notifications', { params }) as Promise<PageResponse<NotificationItem>>
}

export const getNotificationUnreadCountApi = (): Promise<NotificationUnreadCount> => {
  return request.get('/v1/notifications/unread-count') as Promise<NotificationUnreadCount>
}

export const markNotificationReadApi = (id: string): Promise<void> => {
  return request.patch(`/v1/notifications/${id}/read`) as Promise<void>
}

export const markAllNotificationsReadApi = (): Promise<void> => {
  return request.patch('/v1/notifications/read-all') as Promise<void>
}
