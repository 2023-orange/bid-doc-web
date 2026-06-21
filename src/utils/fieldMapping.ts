/**
 * 业务字段枚举值映射
 * 将后端返回的枚举值转换为用户可读的业务文本
 */

// 业务类型映射
export const bizModuleMap: Record<string, string> = {
  DOCUMENT: '文档',
  PROJECT: '项目',
  CHECKLIST: '清单',
  APPROVAL: '审批',
  ARCHIVE: '归档'
}

export const bizModuleOptions = Object.entries(bizModuleMap).map(([value, label]) => ({
  value,
  label
}))

// 场景映射
export const scenarioMap: Record<string, string> = {
  DOCUMENT_APPROVAL: '文档审批',
  PROJECT_APPROVAL: '项目审批',
  CHECKLIST_APPROVAL: '清单审批',
  ARCHIVE_APPROVAL: '归档审批'
}

export const scenarioOptions = Object.entries(scenarioMap).map(([value, label]) => ({
  value,
  label
}))

// 业务分类映射
export const bizCategoryMap: Record<string, string> = {
  BID: '投标',
  CONTRACT: '合同',
  FINANCE: '财务',
  HR: '人力资源',
  GENERAL: '通用'
}

export const bizCategoryOptions = Object.entries(bizCategoryMap).map(([value, label]) => ({
  value,
  label
}))

// 项目类型映射
export const projectTypeMap: Record<string, string> = {
  SMART_PARK: '智慧园区',
  OPS_SERVICE: '运维服务',
  SMART_BUILDING: '智能建筑',
  DATA_CENTER: '数据中心',
  ARCHIVE_DEMO: '归档演示',
  SOFTWARE_DEV: '软件开发',
  SYSTEM_INTEGRATION: '系统集成',
  CONSULTING: '咨询服务'
}

export const projectTypeOptions = Object.entries(projectTypeMap).map(([value, label]) => ({
  value,
  label
}))

// 项目阶段映射
export const projectStageMap: Record<string, string> = {
  WAITING_SUBMIT: '待提交',
  COLLECTING: '资料收集中',
  REVIEWING: '审核中',
  APPROVED: '已批准',
  ARCHIVED: '已归档',
  REJECTED: '已拒绝'
}

export const projectStageOptions = Object.entries(projectStageMap).map(([value, label]) => ({
  value,
  label
}))

// 项目状态映射
export const projectStatusMap: Record<string, string> = {
  NORMAL: '正常',
  PAUSED: '已暂停',
  ARCHIVED: '已归档'
}

export const projectStatusOptions = Object.entries(projectStatusMap).map(([value, label]) => ({
  value,
  label
}))

// 审批状态映射
export const approvalStatusMap: Record<string, string> = {
  DRAFT: '草稿',
  PENDING: '待审批',
  APPROVED: '已通过',
  REJECTED: '已拒绝',
  CANCELED: '已取消'
}

export const approvalStatusOptions = Object.entries(approvalStatusMap).map(([value, label]) => ({
  value,
  label
}))

// 文档状态映射
export const documentStatusMap: Record<string, string> = {
  DRAFT: '草稿',
  ACTIVE: '生效中',
  EXPIRED: '已过期',
  ARCHIVED: '已归档'
}

export const documentStatusOptions = Object.entries(documentStatusMap).map(([value, label]) => ({
  value,
  label
}))

// 清单项状态映射
export const checklistStatusMap: Record<string, string> = {
  PENDING: '待收集',
  COLLECTED: '已收集',
  REVIEWING: '审核中',
  APPROVED: '已通过',
  REJECTED: '需补充',
  ARCHIVED: '已归档'
}

export const checklistStatusOptions = Object.entries(checklistStatusMap).map(([value, label]) => ({
  value,
  label
}))

// 角色映射
export const roleMap: Record<string, string> = {
  SUPER_ADMIN: '超级管理员',
  FOLDER_ADMIN: '文件夹管理员',
  DEPT_MANAGER: '部门经理',
  EMPLOYEE: '普通员工'
}

export const roleOptions = Object.entries(roleMap).map(([value, label]) => ({
  value,
  label
}))

// 通用状态映射
export const statusMap: Record<string, string> = {
  true: '启用',
  false: '禁用',
  ENABLED: '启用',
  DISABLED: '禁用',
  ACTIVE: '启用',
  INACTIVE: '禁用'
}

// 获取映射值的通用函数
export function getMappedValue(value: any, map: Record<string, string>, defaultValue: string = '-'): string {
  if (value === null || value === undefined) return defaultValue
  const key = String(value)
  return map[key] || defaultValue
}

// 获取状态徽章类型
export function getStatusBadgeType(status: boolean | string): 'success' | 'info' | 'warning' | 'danger' {
  if (typeof status === 'boolean') {
    return status ? 'success' : 'info'
  }
  const upperStatus = String(status).toUpperCase()
  const successStates = ['ENABLED', 'ACTIVE', 'APPROVED', 'NORMAL']
  const warningStates = ['PENDING', 'COLLECTING', 'REVIEWING', 'PAUSED']
  const dangerStates = ['DISABLED', 'INACTIVE', 'REJECTED', 'EXPIRED', 'ARCHIVED']

  if (successStates.includes(upperStatus)) return 'success'
  if (warningStates.includes(upperStatus)) return 'warning'
  if (dangerStates.includes(upperStatus)) return 'danger'
  return 'info'
}
