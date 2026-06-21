export type SubjectType = 'USER' | 'ROLE' | 'DEPT'
export type GrantScope = 'SELF' | 'SELF_AND_DESCENDANTS'
export type ManageScope = 'SELF' | 'SELF_AND_DESCENDANTS'

export type FolderPermissionCode =
  | 'FOLDER_VIEW'
  | 'FOLDER_CREATE'
  | 'FOLDER_EDIT'
  | 'FOLDER_RENAME'
  | 'FOLDER_DELETE'
  | 'FOLDER_MOVE'
  | 'FOLDER_COPY'
  | 'FOLDER_GRANT'
  | 'FOLDER_MANAGER_SET'

export interface FolderGrant {
  grantId: string
  folderId: string
  subjectType: SubjectType
  subjectId: string
  permissionCode: FolderPermissionCode
  grantScope: GrantScope
  effectiveFrom?: string | null
  effectiveTo?: string | null
  createdAt: string
  createdBy: string
}

export interface FolderGrantCreateReq {
  subjectType: SubjectType
  subjectId: string
  permissionCodes: FolderPermissionCode[]
  grantScope: GrantScope
  effectiveFrom?: string | null
  effectiveTo?: string | null
}

export interface FolderManager {
  managerId: string
  folderId: string
  userId: string
  manageScope: ManageScope
  createdAt: string
  createdBy: string
}

export interface FolderManagerCreateReq {
  userId: string
  manageScope: ManageScope
}
