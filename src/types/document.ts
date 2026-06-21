export interface Document {
  id: string
  folderId: string
  name: string
  currentVersionNo: number
  ownerUserId: string
  ownerDeptId: string
  remark?: string
  createdAt: string
  updatedAt: string
}

export interface DocumentListItem {
  id: string
  name: string
  currentVersionNo: number
  latestSize: number
  latestMime: string
  ownerUserId: string
  createdAt: string
}

export interface DocumentDetail {
  id: string
  folderId: string
  name: string
  documentNo?: string
  currentVersionNo: number
  currentVersion: DocumentVersion
  ownerUserId: string
  ownerDeptId: string
  businessCategory?: string
  tenderStructureCategory?: string
  sensitiveLevel?: string
  sourceType?: string
  hasExpireDate?: boolean
  effectiveDate?: string
  expireDate?: string
  documentStatus?: string
  remark?: string
  createdAt: string
  updatedAt: string
}

export interface DocumentVersion {
  versionNo: number
  size: number
  mimeType: string
  originalFilename: string
  uploadedByUserId: string
  uploadedAt: string
  changeLog?: string
}

export interface DocumentUploadReq {
  file: File
  name?: string
  remark?: string
  changeLog?: string
}

export interface DocumentUploadResp {
  documentId: string
  versionNo: number
  name: string
  size: number
  mimeType: string
}

export interface DocumentVersionUploadReq {
  file: File
  changeLog?: string
}

export interface DocumentSearchParams {
  keyword?: string
  folderId?: string
  recursive?: boolean
  mimeType?: string
  ownerUserId?: string
  documentNo?: string
  documentStatus?: string
  businessCategory?: string
  sensitiveLevel?: string
  ownerDeptId?: string
  expiredOnly?: boolean
  createdFrom?: string
  createdTo?: string
  favoriteFolderOnly?: boolean
  tagIds?: string[]
  sortBy?: 'createdAt' | 'name' | 'size'
  sortOrder?: 'asc' | 'desc'
  page?: number
  size?: number
}

export interface DocumentMetadataReq {
  documentName?: string
  businessCategory?: string
  tenderStructureCategory?: string
  sensitiveLevel?: string
  ownerDeptId?: string
  sourceType?: string
  hasExpireDate?: boolean
  effectiveDate?: string
  expireDate?: string
  remark?: string
}

export interface BindableDocumentQuery {
  keyword?: string
  page?: number
  size?: number
}

export interface DocumentUseGrantReq {
  versionNo?: number
  projectId?: string
  granteeId: string
  approvalInstanceId?: string | null
  grantType?: string
  scenario?: string
  validFrom?: string
  validUntil?: string
  reason?: string
}

export interface DocumentUseGrantResp {
  grantId: string
}

export interface DocumentUseGrant {
  id: string
  documentId: string
  versionNo: number
  projectId?: string
  applicantId?: string
  granteeId: string
  approvalInstanceId?: string
  grantType?: string
  scenario?: string
  validFrom?: string
  validUntil?: string
  status?: string
  reason?: string
  createdAt?: string
}

export interface DocumentSearchHistoryItem {
  id: string
  keyword: string
  folderId: string
  resultCount: number
  searchTime: string
}

export interface DocumentHotSearchItem {
  keyword: string
  searchCount: number
}

export interface DocumentStorageStats {
  totalDocuments: number
  totalSize: number
  totalVersions: number
  totalSizeReadable?: string
  myDocuments?: number
  mySize?: number
  mySizeReadable?: string
}

export interface DocumentTypeStats {
  mimeType: string
  count: number
  totalSize: number
  totalSizeReadable?: string
}

export interface DocumentPopularItem {
  id: string
  name: string
  currentVersionNo: number
  size: string
  mimeType: string
  ownerUserId: string
  downloadCount: number
  createdAt: string
}

