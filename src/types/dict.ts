export interface DictItem {
  type: string
  code: string
  name: string
  description?: string
  sort?: number
}

export type DictMap = Record<string, DictItem[]>
