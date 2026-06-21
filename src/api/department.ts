import request from './request'
import type {
  Department,
  DepartmentCreateReq,
  DepartmentUpdateReq,
  DepartmentStatusUpdateReq
} from '@/types/department'

/**
 * 创建部门
 */
export const createDepartmentApi = (data: DepartmentCreateReq): Promise<{ id: string }> => {
  return request.post('/v1/departments', data)
}

/**
 * 查询部门树
 * 返回树形结构，后端已组装
 */
export const getDepartmentTreeApi = (): Promise<Department[]> => {
  return request.get('/v1/departments')
}

/**
 * 查询部门详情
 */
export const getDepartmentDetailApi = (id: string): Promise<Department> => {
  return request.get(`/v1/departments/${id}`)
}

/**
 * 更新部门信息
 */
export const updateDepartmentApi = (id: string, data: DepartmentUpdateReq): Promise<void> => {
  return request.put(`/v1/departments/${id}`, data)
}

/**
 * 启用/禁用部门
 */
export const updateDepartmentStatusApi = (id: string, data: DepartmentStatusUpdateReq): Promise<void> => {
  return request.patch(`/v1/departments/${id}/status`, data)
}

/**
 * 删除空部门
 * 仅当部门下无用户且无子部门时可删除
 */
export const deleteDepartmentApi = (id: string): Promise<void> => {
  return request.delete(`/v1/departments/${id}`)
}

// 导出别名供其他组件使用
export const changeDepartmentStatusApi = updateDepartmentStatusApi
export const getDepartmentsApi = getDepartmentTreeApi
