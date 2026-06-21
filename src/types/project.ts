export interface Project {
  id: string
  projectNo?: string
  projectName: string
  tenderUnit?: string
  ownerDeptId: string
  projectType?: string
  projectStage?: string
  projectStatus?: string
  bidDeadline?: string
  folderId?: string
  createdAt?: string
  updatedAt?: string
  ownerUserName?: string
  ownerDeptName?: string
  memberCount?: number
  documentCount?: number
  checklistProgress?: {
    total: number
    completed: number
    percentage: number
  }
}

export interface ProjectCreateReq {
  projectName: string
  tenderUnit?: string
  ownerDeptId: string
  projectType?: string
  bidDeadline?: string
  folderId?: string
  ownerUserIds?: string[]
  materialOwnerUserIds?: string[]
  memberUserIds?: string[]
}

export interface ProjectUpdateReq {
  projectName?: string
  tenderUnit?: string
  projectType?: string
  bidDeadline?: string
  folderId?: string
}

export interface ProjectQuery {
  keyword?: string
  projectNo?: string
  ownerDeptId?: string
  projectType?: string
  projectStage?: string
  projectStatus?: string
  ownerUserId?: string
  deadlineFrom?: string
  deadlineTo?: string
  page?: number
  size?: number
}

export interface ProjectIdResp {
  id: string
}

export interface ProjectMemberReq {
  userIds: string[]
  memberRole: string
}

export interface ProjectStageReq {
  projectStage: string
}

export interface ProjectStatusReq {
  projectStatus: string
}

export interface ProjectArchiveRecord {
  id: string
  projectId: string
  archiveNo?: string
  archiveStatus?: string
  archivedAt?: string
  archivedBy?: string
  archiveReason?: string
  checklistTotal?: number
  checklistComplete?: number
  documentTotal?: number
  snapshotHash?: string
  remark?: string
}

export interface ProjectArchiveChecklistSnapshot {
  id: string
  archiveRecordId: string
  projectId: string
  checklistItemId?: string
  templateItemId?: string
  itemName?: string
  requiredFlag?: boolean
  itemStatus?: string
  boundDocumentCount?: number
  snapshotJson?: string
}

export interface ProjectArchiveDocumentSnapshot {
  id: string
  archiveRecordId: string
  projectId: string
  checklistItemId?: string
  documentId?: string
  versionNo?: number
  documentName?: string
  documentStatus?: string
  versionStatus?: string
  expireAt?: string
  storageType?: string
  fileSize?: number
  snapshotJson?: string
}

export interface ProjectArchiveDetail {
  record: ProjectArchiveRecord
  checklistSnapshots: ProjectArchiveChecklistSnapshot[]
  documentSnapshots: ProjectArchiveDocumentSnapshot[]
}

export interface ProjectWorkbenchSummary {
  projectId: string
  projectNo: string
  projectName: string
  projectStage: string
  projectStatus: string
  bidDeadline?: string
  checklistCompletionRate: number
  riskCount: number
  readOnly: boolean
  primaryActions: string[]
}

export interface ProjectWorkbenchBasicInfo {
  id: string
  projectNo: string
  projectName: string
  tenderUnit?: string
  projectType?: string
  projectStage: string
  projectStatus: string
  bidDeadline?: string
  remark?: string
}

export interface ProjectWorkbenchOrganization {
  ownerDeptId: string
  ownerDeptName: string
  businessUnit?: string
  owners: Array<{ userId: string; userName: string }>
  materialOwners: Array<{ userId: string; userName: string }>
  participantCount: number
}

export interface ProjectWorkbenchChecklistStats {
  total: number
  complete: number
  pendingCollect: number
  pendingReview: number
  needSupplement: number
  archived: number
  overdue: number
  boundDocumentCount: number
}

export interface ProjectWorkbenchRiskSummary {
  code: string
  name: string
  level: string
  count: number
}

export interface ProjectWorkbenchMemberResponsibility {
  userId: string
  userName: string
  memberRole: string
  assignedChecklistCount: number
  completedChecklistCount: number
}

export interface ProjectWorkbenchChecklistItem {
  id: string
  itemName: string
  status: string
  ownerUserId?: string
  ownerUserName?: string
  deadline?: string
  boundDocumentCount: number
  overdue: boolean
}

export interface ProjectWorkbenchFile {
  id: string
  name: string
  folderId: string
  folderPath: string
  currentVersionNo: number
  latestMime?: string
  fileSize?: number
  updatedAt: string
}

export interface ProjectWorkbenchApprovalSummary {
  instanceId: string
  bizModule: string
  bizId: string
  businessTitle: string
  instanceStatus: string
  instanceStatusName: string
  submitterUserId: string
  submitterName: string
  currentNodeName?: string
  currentApproverName?: string
  createdAt: string
}

export interface ProjectWorkbenchArchiveRecord {
  id: string
  archiveNo: string
  archivedAt: string
  archivedBy: string
  checklistComplete: number
  checklistTotal: number
  documentTotal: number
}

export interface ProjectWorkbenchOperationLog {
  id: string
  operatorUserId: string
  operatorName: string
  operationType: string
  operationTarget: string
  operationDetail: string
  operatedAt: string
}

export interface ProjectWorkbenchTab {
  code: string
  label: string
}

export interface ProjectWorkbenchDetail {
  summary: ProjectWorkbenchSummary
  basicInfo: ProjectWorkbenchBasicInfo
  organization: ProjectWorkbenchOrganization
  checklistStats: ProjectWorkbenchChecklistStats
  riskSummaries: ProjectWorkbenchRiskSummary[]
  memberResponsibilities: ProjectWorkbenchMemberResponsibility[]
  checklist: ProjectWorkbenchChecklistItem[]
  projectFiles: ProjectWorkbenchFile[]
  approvalSummaries: ProjectWorkbenchApprovalSummary[]
  archiveRecords: ProjectWorkbenchArchiveRecord[]
  operationLogs: ProjectWorkbenchOperationLog[]
  tabs: ProjectWorkbenchTab[]
}
