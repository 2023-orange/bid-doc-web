import request from './request'
import type { PageResponse } from '@/types/api'
import type {
  Project,
  ProjectArchiveDetail,
  ProjectCreateReq,
  ProjectIdResp,
  ProjectMemberReq,
  ProjectQuery,
  ProjectStageReq,
  ProjectStatusReq,
  ProjectUpdateReq,
  ProjectWorkbenchDetail
} from '@/types/project'

export const createProjectApi = (data: ProjectCreateReq): Promise<ProjectIdResp> => {
  return request.post('/v1/projects', data) as Promise<ProjectIdResp>
}

export const updateProjectApi = (id: string, data: ProjectUpdateReq): Promise<void> => {
  return request.put(`/v1/projects/${id}`, data) as Promise<void>
}

export const getProjectDetailApi = (id: string): Promise<Project> => {
  return request.get(`/v1/projects/${id}`) as Promise<Project>
}

export const getProjectArchiveApi = (id: string): Promise<ProjectArchiveDetail> => {
  return request.get(`/v1/projects/${id}/archive`) as Promise<ProjectArchiveDetail>
}

export const getProjectsApi = (params: ProjectQuery): Promise<PageResponse<Project>> => {
  return request.get('/v1/projects', { params }) as Promise<PageResponse<Project>>
}

export const addProjectMembersApi = (id: string, data: ProjectMemberReq): Promise<void> => {
  return request.post(`/v1/projects/${id}/members`, data) as Promise<void>
}

export const removeProjectMemberApi = (id: string, userId: string): Promise<void> => {
  return request.delete(`/v1/projects/${id}/members/${userId}`) as Promise<void>
}

export const updateProjectStageApi = (id: string, data: ProjectStageReq): Promise<void> => {
  return request.patch(`/v1/projects/${id}/stage`, data) as Promise<void>
}

export const updateProjectStatusApi = (id: string, data: ProjectStatusReq): Promise<void> => {
  return request.patch(`/v1/projects/${id}/status`, data) as Promise<void>
}

export const getProjectWorkbenchApi = (id: string): Promise<ProjectWorkbenchDetail> => {
  return request.get(`/v1/projects/${id}/workbench`) as Promise<ProjectWorkbenchDetail>
}
