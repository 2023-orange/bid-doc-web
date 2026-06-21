export interface Tag {
  id: string
  name: string
  createdAt: string
  createdBy?: string
}

export interface TagCreateReq {
  name: string
}

export interface DocumentTagBindReq {
  tagIds: string[]
}
