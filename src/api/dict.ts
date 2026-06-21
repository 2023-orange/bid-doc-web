import request from './request'
import type { DictItem, DictMap } from '@/types/dict'

export const getAllDictsApi = (): Promise<DictMap> => {
  return request.get('/v1/dicts') as Promise<DictMap>
}

export const getDictByTypeApi = (type: string): Promise<DictItem[]> => {
  return request.get(`/v1/dicts/${type}`) as Promise<DictItem[]>
}
