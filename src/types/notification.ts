export interface NotificationItem {
  id: string
  type?: string
  title: string
  content?: string
  bizType?: string
  bizId?: string
  readFlag: boolean
  readAt?: string
  createdAt: string
}

export interface NotificationQuery {
  page?: number
  size?: number
  unreadOnly?: boolean
}

export interface NotificationUnreadCount {
  count: number
}
