# 前端需要的后端接口建议

## 背景
前端在实现管理后台页面时，发现部分核心功能缺少对应的后端API接口支持。本文档列出需要后端补充的接口。

## 1. 用户管理模块

### 1.1 分页查询用户列表
**接口**: `GET /api/v1/users`

**需求场景**: 用户管理页面需要展示所有用户的分页列表，支持筛选和搜索。

**查询参数**:
- `keyword` (string, optional) - 搜索关键字（用户名/真实姓名/手机号）
- `deptId` (string, optional) - 部门ID筛选
- `status` (boolean, optional) - 状态筛选（true=启用，false=禁用）
- `roleCode` (string, optional) - 角色码筛选
- `page` (number, default=1) - 页码
- `size` (number, default=20) - 每页数量

**响应字段**:
```json
{
  "list": [
    {
      "id": "string",
      "username": "string",
      "realName": "string",
      "mobile": "string",
      "email": "string",
      "deptId": "string",
      "deptName": "string",
      "roleCodes": ["string"],
      "status": true,
      "createdAt": "string",
      "updatedAt": "string"
    }
  ],
  "total": 0
}
```

### 1.2 创建用户
**接口**: `POST /api/v1/users`

**请求体**:
```json
{
  "username": "string",
  "password": "string",
  "realName": "string",
  "mobile": "string",
  "email": "string",
  "deptId": "string",
  "roleCodes": ["string"]
}
```

### 1.3 更新用户
**接口**: `PUT /api/v1/users/{id}`

**请求体**: 同创建，password字段可选（不传则不修改密码）

### 1.4 重置用户密码
**接口**: `PATCH /api/v1/users/{id}/password`

**请求体**:
```json
{
  "newPassword": "string"
}
```

---

## 2. 角色管理模块

### 2.1 查询所有角色列表
**接口**: `GET /api/v1/roles`

**需求场景**: 角色管理页面展示系统中所有角色及其描述

**响应字段**:
```json
{
  "list": [
    {
      "code": "string",
      "name": "string",
      "description": "string",
      "userCount": 0
    }
  ]
}
```

**说明**: 
- `userCount` 为该角色下的用户数量
- 返回所有预定义角色（SUPER_ADMIN, FOLDER_ADMIN, DEPT_MANAGER, EMPLOYEE）

---

## 3. 仪表盘统计模块

### 3.1 获取仪表盘统计数据
**接口**: `GET /api/v1/dashboard/stats`

**需求场景**: 仪表盘首页展示系统整体概览和当前用户的工作概览

**响应字段**:
```json
{
  "systemStats": {
    "totalProjects": 0,
    "activeProjects": 0,
    "totalDocuments": 0,
    "totalUsers": 0
  },
  "myStats": {
    "myProjects": 0,
    "myTasks": 0,
    "myDocuments": 0,
    "pendingApprovals": 0
  },
  "recentProjects": [
    {
      "id": "string",
      "projectNo": "string",
      "projectName": "string",
      "projectStatus": "string",
      "updatedAt": "string"
    }
  ],
  "recentDocuments": [
    {
      "id": "string",
      "name": "string",
      "currentVersionNo": 0,
      "updatedAt": "string"
    }
  ],
  "projectStatusDistribution": {
    "NORMAL": 0,
    "PAUSED": 0,
    "ARCHIVED": 0
  },
  "documentTypeDistribution": [
    {
      "mimeType": "string",
      "count": 0
    }
  ]
}
```

---

## 4. 项目管理优化建议

### 4.1 现有接口 `GET /api/v1/projects` 返回字段补充

**建议补充字段**:
- `ownerUserName` (string) - 负责人姓名（避免前端多次查询用户详情）
- `ownerDeptName` (string) - 所属部门名称
- `memberCount` (number) - 项目成员数量
- `documentCount` (number) - 项目资料数量
- `checklistProgress` (object) - 清单进度统计
  ```json
  {
    "total": 0,
    "completed": 0,
    "percentage": 0
  }
  ```

---

## 5. 优先级建议

**P0 - 必须**:
1. `GET /api/v1/users` - 用户列表（用户管理页面核心功能）
2. `GET /api/v1/roles` - 角色列表（角色管理页面核心功能）

**P1 - 重要**:
3. `GET /api/v1/dashboard/stats` - 仪表盘统计（首页体验）
4. `POST /api/v1/users` - 创建用户
5. `PUT /api/v1/users/{id}` - 更新用户

**P2 - 可选**:
6. `PATCH /api/v1/users/{id}/password` - 重置密码
7. 项目列表返回字段优化

---

## 临时解决方案

在后端接口未实现前，前端可以采取以下临时方案：

1. **用户管理页面**: 调用 `GET /api/v1/users/options` 接口作为临时方案（虽然缺少分页，但能展示用户列表）

2. **角色管理页面**: 硬编码显示4个预定义角色，配合 `GET /api/v1/roles/code/{roleCode}/users` 查询每个角色下的用户

3. **仪表盘页面**: 暂时展示占位内容和快捷入口，等统计接口实现后再完善

4. **项目管理页面**: 先实现基本的列表展示，后续补充扩展字段
