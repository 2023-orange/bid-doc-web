export interface WorkflowConditionReq {
  conditionCode: string
  fieldName: string
  operator: string
  compareValue: string
  targetNodeCode: string
  sortOrder: number
}

export interface WorkflowCondition extends WorkflowConditionReq {
  id: string
  definitionId?: string
  nodeId?: string
  createdAt?: string
  updatedAt?: string
}

export interface WorkflowNodeReq {
  nodeCode: string
  nodeName: string
  nodeType: string
  approveMode: string
  assigneeType: string
  assigneeValue: string
  sortOrder: number
  nextNodeCode?: string | null
  rejectToNodeCode?: string | null
  conditions?: WorkflowConditionReq[]
}

export interface WorkflowNode extends Omit<WorkflowNodeReq, 'conditions'> {
  id: string
  definitionId?: string
  conditions?: WorkflowCondition[]
  createdAt?: string
  updatedAt?: string
}

export interface WorkflowDefinitionReq {
  name: string
  scenario: string
  bizModule: string
  bizType: string
  deptId?: string
  businessCategory?: string
}

export interface WorkflowDefinition extends WorkflowDefinitionReq {
  id: string
  version?: number
  enabled?: boolean
  nodes?: WorkflowNode[]
  createdAt?: string
  updatedAt?: string
}

export interface WorkflowDefinitionQuery {
  scenario?: string
  bizType?: string
  enabled?: boolean
  page?: number
  size?: number
}

export interface WorkflowIdResp {
  id: string
}
