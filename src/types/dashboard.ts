export interface DashboardSystemStats {
  totalProjects: number
  activeProjects: number
  totalDocuments: number
  totalUsers: number
}

export interface DashboardMyStats {
  myProjects: number
  myTasks: number
  myDocuments: number
  pendingApprovals: number
}

export interface DashboardRecentProject {
  id: string
  projectNo: string
  projectName: string
  projectStatus: string
  updatedAt: string
}

export interface DashboardRecentDocument {
  id: string
  name: string
  currentVersionNo: number
  updatedAt: string
}

export interface DashboardProjectStatusDistribution {
  NORMAL: number
  PAUSED: number
  ARCHIVED: number
}

export interface DashboardDocumentTypeDistribution {
  mimeType: string
  count: number
}

export interface DashboardStats {
  systemStats: DashboardSystemStats
  myStats: DashboardMyStats
  recentProjects: DashboardRecentProject[]
  recentDocuments: DashboardRecentDocument[]
  projectStatusDistribution: DashboardProjectStatusDistribution
  documentTypeDistribution: DashboardDocumentTypeDistribution[]
}
