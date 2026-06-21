export interface ChecklistTemplate {
  id: string
  templateName: string
  projectType?: string
  enabled: boolean
  items?: ChecklistTemplateItem[]
  createdAt?: string
  updatedAt?: string
}

export interface ChecklistTemplateReq {
  templateName: string
  projectType?: string
  enabled: boolean
}

export interface ChecklistTemplateQuery {
  projectType?: string
  page?: number
  size?: number
}

export interface ChecklistTemplateItem {
  id: string
  templateId?: string
  itemName: string
  description?: string
  required: boolean
  businessCategory?: string
  tenderStructureCategory?: string
  suggestedSensitiveLevel?: string
  allowedSource?: string
  allowedFileTypes?: string
  minCount?: number
  maxCount?: number
  sortOrder?: number
}

export interface ChecklistTemplateItemReq {
  itemName: string
  description?: string
  required: boolean
  businessCategory?: string
  tenderStructureCategory?: string
  suggestedSensitiveLevel?: string
  allowedSource?: string
  allowedFileTypes?: string
  minCount?: number
  maxCount?: number
  sortOrder?: number
}

export interface ProjectChecklistItem {
  id: string
  projectId: string
  templateItemId?: string
  itemName: string
  description?: string
  required: boolean
  businessCategory?: string
  tenderStructureCategory?: string
  sensitiveLevel?: string
  allowedSource?: string
  allowedFileTypes?: string
  minCount?: number
  maxCount?: number
  deadline?: string
  ownerUserId?: string
  status?: string
  sortOrder?: number
  documents?: ProjectChecklistDocument[]
  createdAt?: string
  updatedAt?: string
}

export interface ProjectChecklistDocument {
  documentId: string
  documentName?: string
  versionNo?: number
  boundAt?: string
}

export interface ChecklistOwnerReq {
  ownerUserId: string
  deadline?: string
}

export interface ChecklistBindDocumentReq {
  documentId: string
  versionNo?: number
}
