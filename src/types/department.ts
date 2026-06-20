export type DepartmentStatus = 0 | 1

export interface DepartmentManageNode {
  id: string
  name: string
  parentId: string | null
  parentName: string | null
  level: number
  sortOrder: number
  managerUserId: string | null
  status: DepartmentStatus
  remark: string | null
  createdAt: string
  updatedAt: string
  hasChildren: boolean
  memberCount?: number
  projectCount?: number
  children: DepartmentManageNode[]
}

export type Department = DepartmentManageNode
export type DepartmentTreeNode = DepartmentManageNode

export interface DepartmentCreateReq {
  name: string
  parentId?: string | null
  sortOrder?: number
  managerUserId?: string | null
  status?: DepartmentStatus
  remark?: string | null
}

export interface DepartmentUpdateReq {
  name: string
  parentId?: string | null
  sortOrder?: number
  managerUserId?: string | null
  status?: DepartmentStatus
  remark?: string | null
}

export interface DepartmentStatusUpdateReq {
  status: DepartmentStatus
  cascadeDeptIds?: string[]
}
