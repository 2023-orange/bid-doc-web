export interface Result<T = any> {
  code: number
  message: string
  data: T
  timestamp: string
}

export interface PageResponse<T = any> {
  list?: T[]
  records?: T[]
  total: number
  page: number
  size: number
}
