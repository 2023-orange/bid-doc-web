# bid-doc-web 前端 API 覆盖矩阵

> **生成时间**: 2026-06-21  
> **文档版本**: v1.0  
> **后端接口文档**: api-doc-frontend.md v2.5

## 文档说明

本文档详细记录了后端接口在前端的实现覆盖情况，包括：
- API 函数实现状态
- TypeScript 类型定义状态
- 页面/组件实现状态
- 路由配置状态

**状态标识**：
- ✅ 已完整实现
- 🚧 部分实现/仅骨架
- ❌ 未实现
- ⚠️ 实现但需完善
- 🔒 后端接口未实现/文档不明确

---

## 覆盖率统计

### 模块覆盖率

| 模块 | 总接口数 | 已实现 | 部分实现 | 未实现 | 覆盖率 |
|---|---|---|---|---|---|
| 认证模块 | 4 | 4 | 0 | 0 | 100% |
| 用户模块 | 3 | 0 | 0 | 3 | 0% |
| 角色模块 | 4 | 0 | 0 | 4 | 0% |
| 部门模块 | 5 | 0 | 0 | 5 | 0% |
| 文件夹模块 | 12 | 3 | 0 | 9 | 25% |
| 文件夹授权模块 | 3 | 3 | 0 | 0 | 100% |
| 文件夹管理员模块 | 3 | 3 | 0 | 0 | 100% |
| 文档模块 | 22 | 22 | 0 | 0 | 100% |
| 字典模块 | 2 | 2 | 0 | 0 | 100% |
| 文件夹收藏模块 | 3 | 3 | 0 | 0 | 100% |
| 标签模块 | 5 | 5 | 0 | 0 | 100% |
| 审计模块 | 3 | 1 | 0 | 2 | 33% |
| 通知模块 | 4 | 4 | 0 | 0 | 100% |
| 项目模块 | 10 | 10 | 0 | 0 | 100% |
| 清单模板模块 | 8 | 8 | 0 | 0 | 100% |
| 项目清单模块 | 5 | 5 | 0 | 0 | 100% |
| 审批模块 | 12 | 8 | 0 | 4 | 67% |
| 流程定义模块 | 9 | 9 | 0 | 0 | 100% |

**总计**: 117 个接口，83 已实现，0 部分实现，34 未实现，整体覆盖率 **70.9%**

---

## 1. 认证模块 (4 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/auth/register` | POST | ✅ `registerApi` | ✅ `RegisterReq`, `RegisterResp` | ✅ `RegisterView.vue` | ✅ `/register` | ✅ 完整 | - |
| `/api/v1/auth/login` | POST | ✅ `loginApi` | ✅ `LoginReq`, `LoginResp` | ✅ `LoginView.vue` | ✅ `/login` | ✅ 完整 | - |
| `/api/v1/auth/me` | GET | ✅ `getCurrentUserApi` | ✅ `User` | ✅ 布局组件使用 | - | ✅ 完整 | - |
| `/api/v1/auth/logout` | POST | ✅ `logoutApi` | - | ✅ 布局组件使用 | - | ✅ 完整 | - |

---

## 2. 用户模块 (3 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/users/options` | GET | ❌ 缺失 | ❌ 缺失 | 🚧 `UserListView.vue` | ✅ `/system/users` | 🚧 部分 | 需实现用户选择器 |
| `/api/v1/users/{id}` | GET | ❌ 缺失 | ✅ `User` | 🚧 `UserListView.vue` | ✅ `/system/users` | 🚧 部分 | 需实现详情查询 |
| `/api/v1/users/{id}/status` | PATCH | ❌ 缺失 | ❌ 缺失 | 🚧 `UserListView.vue` | ✅ `/system/users` | 🚧 部分 | 需实现启用/禁用 |

---

## 3. 角色模块 (4 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/roles/assign` | POST | ❌ 缺失 | ❌ 缺失 | 🚧 `RoleListView.vue` | ✅ `/system/roles` | 🚧 部分 | 需实现角色分配 |
| `/api/v1/roles/revoke` | DELETE | ❌ 缺失 | ❌ 缺失 | 🚧 `RoleListView.vue` | ✅ `/system/roles` | 🚧 部分 | 需实现角色撤销 |
| `/api/v1/roles/user/{userId}` | GET | ❌ 缺失 | ❌ 缺失 | 🚧 `RoleListView.vue` | ✅ `/system/roles` | 🚧 部分 | 需实现用户角色查询 |
| `/api/v1/roles/code/{roleCode}/users` | GET | ❌ 缺失 | ❌ 缺失 | 🚧 `RoleListView.vue` | ✅ `/system/roles` | 🚧 部分 | 需实现角色用户查询 |

---

## 4. 部门模块 (5 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/departments` | POST | ❌ 缺失 | ✅ `DepartmentCreateReq` | 🚧 `DepartmentListView.vue` | ✅ `/system/departments` | 🚧 部分 | 需实现创建功能 |
| `/api/v1/departments` | GET | ❌ 缺失 | ✅ `Department` | 🚧 `DepartmentListView.vue` | ✅ `/system/departments` | 🚧 部分 | 需实现树形列表 |
| `/api/v1/departments/{id}` | PUT | ❌ 缺失 | ✅ `DepartmentUpdateReq` | 🚧 `DepartmentListView.vue` | ✅ `/system/departments` | 🚧 部分 | 需实现编辑功能 |
| `/api/v1/departments/{id}/status` | PATCH | ❌ 缺失 | ✅ `DepartmentStatusUpdateReq` | 🚧 `DepartmentListView.vue` | ✅ `/system/departments` | 🚧 部分 | 需实现状态切换 |
| `/api/v1/departments/{id}` | DELETE | ❌ 缺失 | - | 🚧 `DepartmentListView.vue` | ✅ `/system/departments` | 🚧 部分 | 需实现删除功能 |

---

## 5. 文件夹模块 (12 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/folders` | POST | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现创建功能 |
| `/api/v1/folders/{id}` | GET | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现详情查询 |
| `/api/v1/folders/{id}/name` | PATCH | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现重命名 |
| `/api/v1/folders/{id}` | PUT | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现编辑功能 |
| `/api/v1/folders/children` | GET | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现懒加载 |
| `/api/v1/folders/tree/root` | GET | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现根树加载 |
| `/api/v1/folders/{id}/permissions/me` | GET | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现权限查询 |
| `/api/v1/folders/search` | GET | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现搜索功能 |
| `/api/v1/folders/{id}` | DELETE | ❌ 缺失 | - | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现删除功能 |
| `/api/v1/folders/batch` | DELETE | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现批量删除 |
| `/api/v1/folders/{id}/move` | PATCH | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现移动功能 |
| `/api/v1/folders/{id}/copy` | POST | ❌ 缺失 | ❌ 缺失 | ✅ `FolderTreeView.vue` | ✅ `/folders` | 🚧 部分 | 需实现复制功能 |

---

## 6. 文件夹授权模块 (3 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/folders/{folderId}/grants` | GET | ✅ `getFolderGrantsApi` | ✅ `FolderGrant` | ⚠️ 需权限管理弹窗 | - | ⚠️ 需完善 | API 已实现，需 UI |
| `/api/v1/folders/{folderId}/grants` | POST | ✅ `createFolderGrantApi` | ✅ `FolderGrantCreateReq` | ⚠️ 需权限管理弹窗 | - | ⚠️ 需完善 | API 已实现，需 UI |
| `/api/v1/folders/{folderId}/grants/{grantId}` | DELETE | ✅ `deleteFolderGrantApi` | - | ⚠️ 需权限管理弹窗 | - | ⚠️ 需完善 | API 已实现，需 UI |

---

## 7. 文件夹管理员模块 (3 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/folders/{folderId}/managers` | GET | ✅ `getFolderManagersApi` | ✅ `FolderManager` | ⚠️ 需管理员弹窗 | - | ⚠️ 需完善 | API 已实现，需 UI |
| `/api/v1/folders/{folderId}/managers` | POST | ✅ `createFolderManagerApi` | ✅ `FolderManagerCreateReq` | ⚠️ 需管理员弹窗 | - | ⚠️ 需完善 | API 已实现，需 UI |
| `/api/v1/folders/{folderId}/managers/{managerId}` | DELETE | ✅ `deleteFolderManagerApi` | - | ⚠️ 需管理员弹窗 | - | ⚠️ 需完善 | API 已实现，需 UI |

---

## 8. 文档模块 (22 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/folders/{folderId}/documents` | POST | ✅ `uploadDocument` | ✅ `DocumentUploadResp` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}` | GET | ✅ `getDocumentDetail` | ✅ `DocumentDetail` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/metadata` | PUT | ✅ `updateDocumentMetadata` | ✅ `DocumentMetadataReq` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/submit-approval` | POST | ✅ `submitDocumentStatusApproval` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/void` | POST | ✅ `voidDocument` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/restore` | POST | ✅ `restoreDocument` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/folders/{folderId}/documents` | GET | ✅ `getDocumentList` | ✅ `DocumentListItem` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}` | DELETE | ✅ `deleteDocument` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/versions` | POST | ✅ `uploadVersion` | ✅ `DocumentVersion` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/versions` | GET | ✅ `getVersionList` | ✅ `DocumentVersion` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/download` | GET | ✅ `downloadDocument` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/versions/{versionNo}/download` | GET | ✅ `downloadVersion` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/preview` | GET | ✅ `previewDocument` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/versions/{versionNo}/preview` | GET | ✅ `previewVersion` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/use-grants` | POST | ✅ `createDocumentUseGrant` | ✅ `DocumentUseGrantReq` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 文档使用授权 |
| `/api/v1/documents/{id}/use-grants/{grantId}` | DELETE | ✅ `revokeDocumentUseGrant` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 文档使用授权 |
| `/api/v1/documents/{id}/use-grants` | GET | ✅ `getDocumentUseGrants` | ✅ `DocumentUseGrant` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 文档使用授权 |
| `/api/v1/documents/search` | GET | ✅ `searchDocuments` | ✅ `DocumentSearchParams` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/bindable` | GET | ✅ `getBindableDocuments` | ✅ `BindableDocumentQuery` | ✅ 项目清单使用 | - | ✅ 完整 | - |
| `/api/v1/documents/search/history` | GET | ✅ `getSearchHistory` | ✅ `DocumentSearchHistoryItem` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/search/history` | DELETE | ✅ `clearSearchHistory` | - | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/search/hot` | GET | ✅ `getHotSearch` | ✅ `DocumentHotSearchItem` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/stats/storage` | GET | ✅ `getStorageStats` | ✅ `DocumentStorageStats` | ✅ `DocumentStatsView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/stats/types` | GET | ✅ `getTypeStats` | ✅ `DocumentTypeStats` | ✅ `DocumentStatsView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/stats/popular` | GET | ✅ `getPopularDocuments` | ✅ `DocumentPopularItem` | ✅ `DocumentStatsView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |

---

## 9. 字典模块 (2 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/dicts` | GET | ✅ `getAllDictsApi` | ✅ `DictMap` | ✅ 多个组件使用 | - | ✅ 完整 | - |
| `/api/v1/dicts/{type}` | GET | ✅ `getDictByTypeApi` | ✅ `DictItem[]` | ✅ 多个组件使用 | - | ✅ 完整 | - |

---

## 10. 文件夹收藏模块 (3 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/folders/favorites` | GET | ✅ `getFolderFavoritesApi` | ✅ `FolderFavorite` | ✅ `FolderTreeView.vue` | ✅ `/folders` | ✅ 完整 | - |
| `/api/v1/folders/{folderId}/favorite` | POST | ✅ `favoriteFolderApi` | - | ✅ `FolderTreeView.vue` | ✅ `/folders` | ✅ 完整 | - |
| `/api/v1/folders/{folderId}/favorite` | DELETE | ✅ `unfavoriteFolderApi` | - | ✅ `FolderTreeView.vue` | ✅ `/folders` | ✅ 完整 | - |

---

## 11. 标签模块 (5 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/tags` | GET | ✅ `getTagsApi` | ✅ `Tag` | ✅ `TagManageView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/tags` | POST | ✅ `createTagApi` | ✅ `TagCreateReq` | ✅ `TagManageView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/tags/{id}` | DELETE | ✅ `deleteTagApi` | - | ✅ `TagManageView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/tags` | PUT | ✅ `bindDocumentTagsApi` | ✅ `DocumentTagBindReq` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/documents/{id}/tags` | GET | ✅ `getDocumentTagsApi` | ✅ `Tag[]` | ✅ `DocumentListView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |

---

## 12. 审计模块 (3 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/audit/logs` | GET | ✅ `getAuditLogsApi` | ✅ `AuditLog`, `AuditLogQuery` | ✅ `AuditLogView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/audit/logs/{id}` | GET | ❌ 缺失 | ❌ 缺失 | ✅ `AuditLogView.vue` | ❌ 缺失路由 | 🚧 部分 | 需实现详情查询 |
| `/api/v1/audit/timeline` | GET | ❌ 缺失 | ❌ 缺失 | ❌ 缺失 | ❌ 缺失路由 | ❌ 未实现 | 需实现时间线 |

---

## 13. 通知模块 (4 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/notifications` | GET | ✅ `getNotificationsApi` | ✅ `NotificationItem` | ✅ `NotificationCenterView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/notifications/unread-count` | GET | ✅ `getNotificationUnreadCountApi` | ✅ `NotificationUnreadCount` | ✅ 布局组件使用 | - | ✅ 完整 | - |
| `/api/v1/notifications/{id}/read` | PATCH | ✅ `markNotificationReadApi` | - | ✅ `NotificationCenterView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/notifications/read-all` | PATCH | ✅ `markAllNotificationsReadApi` | - | ✅ `NotificationCenterView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |

---

## 14. 项目模块 (10 个接口)

| 接口路径 | 方法 | API 函数 | 类型定义 | 页面/组件 | 路由 | 状态 | 备注 |
|---|---|---|---|---|---|---|---|
| `/api/v1/projects` | POST | ✅ `createProjectApi` | ✅ `ProjectCreateReq` | ✅ 项目列表使用 | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}` | PUT | ✅ `updateProjectApi` | ✅ `ProjectUpdateReq` | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}` | GET | ✅ `getProjectDetailApi` | ✅ `Project` | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}/workbench` | GET | ✅ `getProjectWorkbenchApi` | ✅ `ProjectWorkbenchDetail` | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects` | GET | ✅ `getProjectsApi` | ✅ `ProjectQuery` | ✅ 项目列表使用 | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}/members` | POST | ✅ `addProjectMembersApi` | ✅ `ProjectMemberReq` | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}/members/{userId}` | DELETE | ✅ `removeProjectMemberApi` | - | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}/stage` | PATCH | ✅ `updateProjectStageApi` | ✅ `ProjectStageReq` | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}/status` | PATCH | ✅ `updateProjectStatusApi` | ✅ `ProjectStatusReq` | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |
| `/api/v1/projects/{id}/archive` | GET | ✅ `getProjectArchiveApi` | ✅ `ProjectArchiveDetail` | ✅ `ProjectDetailView.vue` | ❌ 缺失路由 | ⚠️ 需完善 | 需配置路由 |

