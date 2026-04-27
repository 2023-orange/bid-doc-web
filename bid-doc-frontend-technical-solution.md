# 文档管理系统前端技术方案（Vue 版）

> 项目：文档管理系统  
> 前端定位：前后端分离的 PC 管理后台  
> 前端技术路线：Vue 3 + TypeScript + Vite + Element Plus  
> 开发方式：Gemini CLI 生成/修改代码 + VSCode 手动审查与本地验证  
> 部署假设：个人开发阶段，本地即生产，不区分 development / production 环境  
> 依据：当前上传压缩包 `bid-doc-system-ai-folder-module-ai-work.zip` 中的后端代码、配置和 SQL 文档

---

## 1. 方案结论

本项目建议采用：

```text
Vue 3 + TypeScript + Vite + Element Plus + Vue Router + Pinia + Axios + dayjs + pnpm
```

首阶段目标不是一次性完成完整文档管理系统，而是先完成：

```text
前端工程底座 + 登录注册 + 当前用户恢复 + 权限路由 + 基础布局 + 部门管理 + 文件夹基础页面骨架
```

当前后端已经具备可联调的模块：

```text
auth      登录、注册、当前用户、登出
user      用户详情、用户启停，但缺少用户分页列表
department 部门新增、部门列表
role      分配角色、撤销角色、查询用户角色、查询角色下用户ID
folder    创建文件夹、详情、重命名、更新、查询子节点、查询根级树
audit     目前只有实体、Mapper、枚举和 SQL，没有对外查询接口
document  当前压缩包代码中未看到实现
```

因此前端第一版应优先围绕 **auth / department / folder** 建立可用闭环。用户管理和角色管理可以先做占位或基础工具页，不宜承诺完整管理能力，因为后端目前缺少用户分页列表、角色列表等关键接口。

---

## 2. 后端当前进度理解

### 2.1 后端技术栈

从 `pom.xml` 和 `application.yml` 可确认，后端当前是单体 Spring Boot 工程：

| 分类 | 当前后端技术 |
|---|---|
| Java | Java 17 |
| 框架 | Spring Boot 3.2.4 |
| Web | Spring MVC |
| 数据库 | PostgreSQL |
| ORM | MyBatis-Plus |
| 缓存 / 会话 | Redis |
| 认证鉴权 | Sa-Token + sa-token-jwt |
| 接口文档 | Knife4j / OpenAPI 依赖已引入 |
| 参数校验 | Jakarta Validation |
| 构建 | Maven Wrapper |

项目当前是一个后端 Maven 工程，前端不在该压缩包内。

---

### 2.2 后端统一响应格式

后端 `ApiResponse<T>` 统一返回：

```ts
interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: string
}
```

注意：后端 `JacksonConfig` 已将 `Long` 和 `long` 全局序列化为字符串，用于避免 JS 精度丢失。因此前端类型设计要注意：

```text
后端 Long ID     → 前端 string
后端 long 字段   → 前端优先 string
OffsetDateTime   → 前端 string
```

这意味着前端不要把 `id`、`timestamp`、`expireIn` 直接写死为 `number`。建议类型写成 `string`，必要时在展示层 `Number(value)` 转换。

成功响应：

```json
{
  "code": 0,
  "message": "success",
  "data": {},
  "timestamp": "..."
}
```

前端请求层必须统一判断业务码：

```text
code === 0      成功
code !== 0      业务失败，展示 message
4011001         未登录 / 认证失败，清除 token 后跳转登录页
4031001         权限不足，跳转 403 页面
4032001         文件夹权限不足，建议也按权限不足处理
```

---

### 2.3 后端认证方式

后端 Sa-Token 配置：

```yaml
sa-token:
  token-name: Authorization
```

前端所有非公开接口都要带：

```http
Authorization: <token>
```

登录接口返回：

```ts
interface LoginResp {
  token: string
  expireIn: string
  user: User
  roleCodes: RoleCode[]
}
```

后端登录逻辑会把用户和角色写入 Sa-Token Session，`/api/v1/auth/me` 从 Session 中读取当前用户信息。

---

### 2.4 当前可对接接口清单

#### Auth

| 功能 | 方法 | 路径 | 前端页面 |
|---|---|---|---|
| 注册 | POST | `/api/v1/auth/register` | 注册页 |
| 登录 | POST | `/api/v1/auth/login` | 登录页 |
| 当前用户 | GET | `/api/v1/auth/me` | 刷新恢复登录态 |
| 登出 | POST | `/api/v1/auth/logout` | 顶部栏退出 |

注册后返回 `PENDING`，而登录要求用户 `status === 1`，所以前端注册成功后应提示：

```text
注册成功，账号待管理员启用后才能登录。
```

#### Department

| 功能 | 方法 | 路径 | 权限 |
|---|---|---|---|
| 新增部门 | POST | `/api/v1/departments` | SUPER_ADMIN / DEPT_MANAGER |
| 部门列表 | GET | `/api/v1/departments` | SUPER_ADMIN / DEPT_MANAGER |

当前 `DepartmentCreateReqDTO` 字段是：

```ts
interface DepartmentCreateReq {
  name: string
  parentId: string
  level: 1 | 2
  remark?: string
}
```

注意：后端字段叫 `name`，不是 `deptName`；当前列表返回的是 `SysDepartment`，不是树结构 DTO。

#### User

| 功能 | 方法 | 路径 | 权限 |
|---|---|---|---|
| 用户详情 | GET | `/api/v1/users/{id}` | SUPER_ADMIN |
| 用户启停 | PATCH | `/api/v1/users/{id}/status` | SUPER_ADMIN |

当前缺口：没有用户分页列表接口。因此前端第一版的“用户管理”不应做完整列表页，只能做占位、按 ID 查询、启停测试页，或者等待后端补充：

```http
GET /api/v1/users?page=&size=&keyword=&status=&deptId=
```

#### Role

| 功能 | 方法 | 路径 | 权限 |
|---|---|---|---|
| 分配角色 | POST | `/api/v1/roles/assign` | SUPER_ADMIN |
| 撤销角色 | DELETE | `/api/v1/roles/revoke?userId=&roleCode=` | SUPER_ADMIN |
| 查询用户角色 | GET | `/api/v1/roles/user/{userId}` | 登录用户 |
| 查询角色下用户 ID | GET | `/api/v1/roles/code/{roleCode}/users` | SUPER_ADMIN |

当前角色编码：

```text
SUPER_ADMIN     超级管理员
FOLDER_ADMIN    文件夹管理员
DEPT_MANAGER    部门经理
EMPLOYEE        普通员工
```

当前缺口：没有角色列表接口。前端可先用本地常量枚举四种角色。

#### Folder

当前 `folder` 模块已经有 Controller / Service / Mapper / Entity / DTO，实现了第一版文件夹基础能力。

| 功能 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 创建文件夹 | POST | `/api/v1/folders` | 根级 parentId 为空或 0；根级创建需要 SUPER_ADMIN |
| 文件夹详情 | GET | `/api/v1/folders/{id}` | 返回详情 |
| 重命名 | PATCH | `/api/v1/folders/{id}/name` | 请求体 `{ name }` |
| 更新 | PUT | `/api/v1/folders/{id}` | 更新 remark/status/inheritPermission/sortNo |
| 查询子节点 | GET | `/api/v1/folders/children?parentId=` | parentId 可为空，空则按根级处理 |
| 查询根级树 | GET | `/api/v1/folders/tree/root` | 当前等价于查询 parentId=0 的子节点 |

当前 `FolderCreateReqDTO`：

```ts
interface FolderCreateReq {
  parentId?: string
  name: string
  remark?: string
}
```

当前 `FolderTreeNodeRespDTO`：

```ts
interface FolderTreeNode {
  id: string
  parentId: string
  name: string
  level: number
  sortNo: number
  hasChildren: boolean
  createdAt: string
}
```

当前 `FolderDetailRespDTO`：

```ts
interface FolderDetail {
  id: string
  parentId: string
  name: string
  ancestorIds: string
  level: number
  sortNo: number
  ownerDeptId?: string
  ownerUserId?: string
  inheritPermission: boolean
  status: number
  remark?: string
  createdAt: string
  createdBy?: string
  updatedAt: string
  updatedBy?: string
}
```

注意：文档中曾设计 `/api/v1/folders/{parentId}/children`，但当前真实代码是：

```http
GET /api/v1/folders/children?parentId=
```

前端必须以当前 Controller 为准。

---

## 3. 前端建设目标

### 3.1 第一阶段目标

第一阶段只做“能稳定跑起来、能联调后端”的前端底座：

1. Vue 3 + TypeScript + Vite 工程初始化。
2. 单环境 `.env` 配置。
3. Axios 请求封装，适配后端 `ApiResponse<T>`。
4. token 本地保存与自动注入 `Authorization`。
5. Pinia 保存当前登录态、用户信息和角色码。
6. Vue Router 路由守卫。
7. Element Plus 后台布局。
8. 登录、注册、当前用户恢复、退出。
9. 部门列表和新增部门。
10. 文件夹树/子节点基础页面。

### 3.2 暂不做的事情

第一阶段不要引入：

```text
微前端
SSR / Nuxt
复杂动态路由
完整按钮级权限平台
复杂前端状态缓存库
OpenAPI 自动生成 SDK
移动端适配
文件上传 / 预览
文档全文搜索
审计日志查询页
```

原因：当前你是个人开发者，前端还处于 0 到 1 阶段，复杂度要控制。先把登录、权限、路由、请求、布局和基础模块跑通，比堆功能更重要。

---

## 4. 技术选型

### 4.1 最终技术栈

| 类型 | 选择 | 理由 |
|---|---|---|
| 框架 | Vue 3 | 后台系统开发效率高，上手快，适合个人开发者从后端转全栈 |
| 语言 | TypeScript | 与后端 DTO 对齐，减少字段错误 |
| 构建 | Vite | 启动快，配置简单 |
| UI | Element Plus | 管理后台场景成熟，表单/表格/树/弹窗齐全 |
| 路由 | Vue Router | Vue 官方路由方案 |
| 状态 | Pinia | Vue 官方推荐状态管理，轻量 |
| 请求 | Axios | 拦截器成熟，适合统一处理 token 和业务码 |
| 日期 | dayjs | 轻量处理时间展示 |
| 包管理 | pnpm | 依赖安装快，适合前端项目 |
| 代码编辑 | VSCode | 手动审查、运行、调试方便 |
| AI 开发 | Gemini CLI | 用于生成代码、修改文件、执行命令 |

---

### 4.2 为什么选择 Vue 而不是 React

你已经明确偏向 Vue，并且该系统主要是 PC 后台管理系统，核心页面会包含：

```text
登录注册
部门管理
用户管理
角色管理
文件夹树
文档列表
权限配置
表格筛选
表单弹窗
```

Vue 3 + Element Plus 在这类场景中开发效率更高，模板语法更接近传统后端开发者理解的“页面结构 + 数据绑定 + 事件处理”，对个人开发者更友好。

React 在全栈职业通用性上有优势，但对当前项目来说，Vue 能更快进入有效开发状态。

---

### 4.3 为什么不使用大型后台模板

不建议直接上 `vue-element-admin`、`Soybean Admin`、`Pure Admin` 等大型模板。原因：

1. 模板自带权限、菜单、主题、Mock、动态路由，和你后端当前能力不完全匹配。
2. 对个人开发者来说，理解模板本身会消耗大量时间。
3. 项目还在早期，后端接口也在演进，前端需要轻量、可控。

本项目应从最小后台骨架开始，自己掌握路由、请求、状态和权限设计。

---

## 5. 本地即生产的环境策略

你当前是个人开发者，本地就是生产，因此前端不做 `.env.development` 和 `.env.production` 区分。

只保留：

```text
.env
```

内容：

```env
VITE_API_BASE_URL=/api
```

Vite 代理：

```ts
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    },
  },
}
```

前端接口文件中写：

```ts
request.post('/v1/auth/login', data)
```

最终实际请求：

```text
/api/v1/auth/login
```

不要写成：

```ts
request.post('/api/v1/auth/login', data)
```

否则会变成 `/api/api/v1/...`。

---

## 6. 前端项目结构

推荐项目名：

```text
bid-doc-system-web
```

推荐目录：

```text
bid-doc-system-web
├── .env
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
└── src
    ├── api
    │   ├── request.ts
    │   ├── auth.ts
    │   ├── department.ts
    │   ├── user.ts
    │   ├── role.ts
    │   └── folder.ts
    │
    ├── assets
    ├── components
    │   └── AppLogo.vue
    │
    ├── constants
    │   ├── errorCode.ts
    │   ├── role.ts
    │   └── status.ts
    │
    ├── layouts
    │   └── BasicLayout.vue
    │
    ├── router
    │   ├── index.ts
    │   ├── routes.ts
    │   └── guards.ts
    │
    ├── stores
    │   └── auth.ts
    │
    ├── types
    │   ├── api.ts
    │   ├── auth.ts
    │   ├── user.ts
    │   ├── department.ts
    │   ├── role.ts
    │   └── folder.ts
    │
    ├── utils
    │   ├── token.ts
    │   ├── permission.ts
    │   └── format.ts
    │
    ├── views
    │   ├── login
    │   │   └── LoginView.vue
    │   ├── register
    │   │   └── RegisterView.vue
    │   ├── dashboard
    │   │   └── DashboardView.vue
    │   ├── system
    │   │   ├── DepartmentListView.vue
    │   │   ├── UserListView.vue
    │   │   └── RoleListView.vue
    │   ├── folder
    │   │   └── FolderTreeView.vue
    │   └── exception
    │       ├── ForbiddenView.vue
    │       └── NotFoundView.vue
    │
    ├── App.vue
    └── main.ts
```

---

## 7. 核心类型设计

### 7.1 通用响应类型

```ts
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: string
}
```

分页类型应和后端 `PageResponse<T>` 对齐。当前后端分页结构是：

```ts
export interface PageResponse<T> {
  list: T[]
  page: number
  size: number
  total: number
  totalPages: number
  hasNext: boolean
}
```

不要使用 `records/current` 作为默认分页结构，因为当前后端 `PageResponse` 不是这个字段命名。

---

### 7.2 角色类型

```ts
export type RoleCode =
  | 'SUPER_ADMIN'
  | 'FOLDER_ADMIN'
  | 'DEPT_MANAGER'
  | 'EMPLOYEE'
```

---

### 7.3 用户类型

```ts
import type { RoleCode } from './role'

export interface User {
  id: string
  username: string
  realName: string
  email: string
  mobile: string
  deptId: string
  jobLevel: number
  status: number
  roleCodes?: RoleCode[]
}
```

---

### 7.4 登录类型

```ts
import type { User } from './user'
import type { RoleCode } from './role'

export interface LoginReq {
  username: string
  password: string
}

export interface RegisterReq {
  username: string
  password: string
  realName: string
  email: string
  mobile: string
  deptId: string
  jobLevel: number
}

export interface LoginResp {
  token: string
  expireIn: string
  user: User
  roleCodes: RoleCode[]
}

export interface RegisterResp {
  userId: string
  status: 'PENDING' | string
}
```

---

### 7.5 部门类型

```ts
export interface Department {
  id: string
  name: string
  parentId: string
  level: 1 | 2
  managerUserId?: string
  status: number
  deleted?: boolean
  createdAt?: string
  createdBy?: string
  updatedAt?: string
  updatedBy?: string
  remark?: string
  extensionData?: Record<string, unknown>
}

export interface DepartmentCreateReq {
  name: string
  parentId: string
  level: 1 | 2
  remark?: string
}
```

---

### 7.6 文件夹类型

```ts
export interface FolderCreateReq {
  parentId?: string
  name: string
  remark?: string
}

export interface FolderRenameReq {
  name: string
}

export interface FolderUpdateReq {
  remark?: string
  status: 0 | 1
  inheritPermission: boolean
  sortNo: number
}

export interface FolderTreeNode {
  id: string
  parentId: string
  name: string
  level: number
  sortNo: number
  hasChildren: boolean
  createdAt: string
}

export interface FolderDetail {
  id: string
  parentId: string
  name: string
  ancestorIds: string
  level: number
  sortNo: number
  ownerDeptId?: string
  ownerUserId?: string
  inheritPermission: boolean
  status: number
  remark?: string
  createdAt: string
  createdBy?: string
  updatedAt: string
  updatedBy?: string
}
```

---

## 8. 请求层设计

### 8.1 Axios 封装原则

`src/api/request.ts` 只负责通用能力：

1. 设置 `baseURL`。
2. 自动附加 `Authorization`。
3. 解析 `ApiResponse<T>`。
4. 处理 `code !== 0`。
5. 认证失败跳登录。
6. 权限不足跳 403。

不要在 `request.ts` 中写具体业务接口。

推荐行为：

```text
业务 API 函数拿到的直接是 data，不是完整 ApiResponse。
```

例如：

```ts
const resp = await loginApi({ username, password })
// resp 是 LoginResp，不是 ApiResponse<LoginResp>
```

---

### 8.2 错误码常量

```ts
export const ERROR_CODE = {
  SUCCESS: 0,
  PARAM_INVALID: 4001001,
  RESOURCE_CONFLICT: 4001002,
  BUSINESS_ILLEGAL: 4001003,
  AUTH_FAILED: 4011001,
  ACCOUNT_DISABLED: 4011002,
  LOGIN_LIMITED: 4011003,
  PERMISSION_DENIED: 4031001,
  ROLE_NOT_MATCH: 4031002,
  FOLDER_PERMISSION_DENIED: 4032001,
  RESOURCE_NOT_FOUND: 4041001,
  FOLDER_NOT_FOUND: 4042001,
  FOLDER_PARENT_NOT_FOUND: 4042002,
  FOLDER_NAME_DUPLICATED: 4002001,
  FOLDER_LEVEL_EXCEEDED: 4002002,
  FOLDER_HAS_CHILDREN: 4002003,
  SYSTEM_ERROR: 5001001,
} as const
```

---

## 9. 登录态与权限设计

### 9.1 Token 存储

个人开发阶段建议使用：

```text
localStorage
```

key：

```text
BID_DOC_TOKEN
```

工具函数：

```ts
getToken()
setToken(token: string)
removeToken()
```

---

### 9.2 Pinia auth store

`auth` store 保存：

```text
token
user
roleCodes
```

提供：

```text
setAuth
clearAuth
setUser
setRoleCodes
isLoggedIn
```

刷新页面后，如果 localStorage 中有 token，应调用：

```http
GET /api/v1/auth/me
```

恢复用户信息和角色列表。

---

### 9.3 前端权限边界

前端权限只做用户体验层面的菜单和路由控制，不能当安全边界。真正安全必须以后端权限为准。

前端第一版做角色级权限：

| 页面 | 前端角色要求 |
|---|---|
| Dashboard | 已登录 |
| Department | SUPER_ADMIN / DEPT_MANAGER |
| User | SUPER_ADMIN |
| Role | SUPER_ADMIN |
| Folder | 已登录，具体按钮根据角色控制 |

文件夹权限后续会有更复杂的数据级权限，但当前后端尚未完整暴露授权、管理员、收藏、审计接口，因此前端第一版不要设计复杂权限面板。

---

## 10. 路由设计

推荐路由：

```text
/login
/register
/dashboard
/system/departments
/system/users
/system/roles
/folders
/403
/404
```

路由规则：

1. `/login`、`/register` 公开访问。
2. `/dashboard`、`/folders` 需要登录。
3. `/system/departments` 需要 `SUPER_ADMIN` 或 `DEPT_MANAGER`。
4. `/system/users` 需要 `SUPER_ADMIN`。
5. `/system/roles` 需要 `SUPER_ADMIN`。
6. 未登录访问受保护页面，跳转 `/login`。
7. 已登录访问 `/login`，跳转 `/dashboard`。
8. 无权限访问受保护页面，跳转 `/403`。
9. 未匹配路径跳转 `/404`。

重要提醒：

```text
App.vue 必须只保留 <router-view />，否则访问不同路径可能仍显示 Vite 默认首页。
main.ts 必须 app.use(router)，否则 Vue Router 不会生效。
```

---

## 11. 页面方案

### 11.1 登录页

对接：

```http
POST /api/v1/auth/login
```

成功后：

1. 保存 token 到 localStorage。
2. 保存 user 和 roleCodes 到 Pinia。
3. 跳转 redirect 或 `/dashboard`。

表单字段：

```text
username
password
```

---

### 11.2 注册页

对接：

```http
POST /api/v1/auth/register
```

字段：

```text
username
password
realName
email
mobile
deptId
jobLevel
```

注册成功后提示待启用，不要自动登录。

---

### 11.3 部门管理页

第一版功能：

1. 部门列表。
2. 新增部门弹窗。
3. level 只允许 1 或 2。
4. parentId 必填。

注意：当前后端部门列表不是树结构。前端可以先用普通表格展示，后续后端补树接口再替换。

---

### 11.4 用户管理页

当前不建议直接做完整用户列表，因为后端缺少分页列表接口。

第一版可以做：

1. 页面占位。
2. 按用户 ID 查询详情。
3. 启用 / 禁用指定用户。

后端补齐用户分页接口后，再升级为完整用户管理页。

---

### 11.5 角色管理页

当前角色列表可以使用本地常量：

```text
SUPER_ADMIN
FOLDER_ADMIN
DEPT_MANAGER
EMPLOYEE
```

第一版可做：

1. 查询某用户角色。
2. 为用户分配角色。
3. 撤销用户角色。

注意：撤销角色接口当前是 query 参数，不是 JSON body：

```http
DELETE /api/v1/roles/revoke?userId=xxx&roleCode=EMPLOYEE
```

---

### 11.6 文件夹页面

由于当前后端已经实现 folder 基础接口，建议第二个可联调业务页面就是文件夹管理。

第一版功能：

1. 左侧文件夹树。
2. 进入页面调用 `/v1/folders/tree/root`。
3. 展开节点时调用 `/v1/folders/children?parentId=xxx`。
4. 新增文件夹。
5. 重命名文件夹。
6. 查看详情。
7. 编辑基础属性：remark、status、inheritPermission、sortNo。

暂不做：

```text
删除
移动
复制
授权管理
文件夹管理员
收藏
审计日志
```

因为当前真实后端 Controller 尚未暴露这些接口。

---

## 12. 菜单设计

左侧菜单建议：

```text
首页
文件夹管理
系统管理
  部门管理
  用户管理
  角色管理
```

菜单显示规则：

| 菜单 | 显示条件 |
|---|---|
| 首页 | 已登录 |
| 文件夹管理 | 已登录 |
| 部门管理 | SUPER_ADMIN / DEPT_MANAGER |
| 用户管理 | SUPER_ADMIN |
| 角色管理 | SUPER_ADMIN |

菜单权限用 `roleCodes` 判断，不要做复杂动态路由。第一版保持静态路由 + 菜单过滤即可。

---

## 13. Gemini CLI + VSCode 开发流程

你当前的开发方式是：

```text
Gemini CLI 负责生成/修改代码
VSCode 负责人工审查、运行、手动测试验证
```

建议采用小任务迭代，不要让 Gemini 一次性生成完整系统。

### 13.1 每次给 Gemini 的任务边界

每次只让 Gemini 做一个小闭环，例如：

```text
只修 router
只修 request.ts
只实现 login 页面
只实现 auth store
只实现 department API
只实现 DepartmentListView
```

不要给：

```text
帮我实现整个文档管理系统
```

这类任务太大，容易产生不可控代码。

---

### 13.2 Gemini CLI 命令注意事项

你是在 Windows / PowerShell 环境中使用 Gemini CLI。提示词中要明确：

```text
你当前在 Windows PowerShell 环境中执行命令。
不要使用 Linux/macOS 风格命令。
不要使用 heredoc。
不要使用反斜杠换行。
命令请一步一步执行。
```

如果 Vite 终端显示：

```text
press o + enter to open in browser
press u + enter to show server url
```

表示服务已经启动，不是卡住。输入 `u` 回车可以查看地址，输入 `o` 回车可以打开浏览器。

---

### 13.3 推荐 Gemini 任务顺序

#### 任务 1：修正基础路由

验收：

```text
/login 显示登录页
/register 显示注册页
/dashboard 未登录跳 /login
/unknown 跳 /404
```

#### 任务 2：实现 request.ts

验收：

```text
baseURL 是 /api
请求头携带 Authorization
code === 0 返回 data
4011001 清 token 并跳 /login
4031001/4032001 跳 /403
```

#### 任务 3：实现 auth store 和 token 工具

验收：

```text
登录成功后 localStorage 有 BID_DOC_TOKEN
刷新页面后可根据 token 调 /auth/me 恢复用户信息
退出登录后 token 被清除
```

#### 任务 4：实现登录注册联调

验收：

```text
登录成功跳 dashboard
登录失败展示后端 message
注册成功提示账号待启用
```

#### 任务 5：实现基础布局和菜单权限

验收：

```text
左侧菜单可显示
不同角色菜单显示不同
顶部显示当前用户
退出可用
```

#### 任务 6：实现部门管理

验收：

```text
能调用 GET /v1/departments
能调用 POST /v1/departments
字段 name/parentId/level/remark 与后端一致
```

#### 任务 7：实现文件夹树页面

验收：

```text
能加载根级文件夹
能展开子节点
能新增文件夹
能重命名文件夹
能查看详情
```

---

## 14. VSCode 手动验证清单

每次 Gemini 修改代码后，建议你在 VSCode 中按以下顺序验证。

### 14.1 静态检查

```powershell
pnpm install
pnpm build
```

如果项目有 type-check 脚本：

```powershell
pnpm type-check
```

### 14.2 启动检查

后端：

```powershell
mvnw.cmd spring-boot:run
```

前端：

```powershell
pnpm dev
```

浏览器访问：

```text
http://localhost:5173
```

### 14.3 路由检查

```text
/login
/register
/dashboard
/system/departments
/system/users
/system/roles
/folders
/403
/404
```

### 14.4 登录检查

1. 未登录访问 `/dashboard`，应跳 `/login`。
2. 登录成功后，应跳 `/dashboard`。
3. localStorage 中应有 `BID_DOC_TOKEN`。
4. 刷新页面后，不应丢失登录状态。
5. 退出登录后，token 应清除。

### 14.5 API 检查

浏览器 DevTools Network 中检查：

```text
请求路径是否是 /api/v1/...
请求头是否有 Authorization
响应 code 是否按预期处理
接口失败时是否展示 message
```

---

## 15. 当前后端对前端的影响和风险

### 15.1 Long ID 已转字符串

后端已经配置 Long 转 String。前端所有 ID 都应使用 `string`。这是当前最重要的类型约定。

### 15.2 用户列表接口缺失

前端不能完整实现用户管理列表。需要后端补：

```http
GET /api/v1/users
```

建议支持：

```text
page
size
keyword
status
deptId
```

### 15.3 角色列表接口缺失

角色目前可用本地枚举，但后续最好补：

```http
GET /api/v1/roles
```

### 15.4 部门列表不是树

后端当前返回平铺 `SysDepartment`。前端第一版不要强依赖树形结构。

### 15.5 folder 权限还未完整闭环

当前 folder Service 对根级创建/编辑有 SUPER_ADMIN 保护，但非根节点的数据级权限还没有完整实现授权校验。前端可以做按钮级体验控制，但不能把它当安全边界。

### 15.6 文档模块尚未实现

当前压缩包中没有看到 document 模块的真实 Java 实现。因此前端不要提前做文档上传、下载、预览等完整页面。可以先预留菜单或路由，但不要进入联调承诺。

### 15.7 密码安全是后端风险

当前登录逻辑是明文密码比对。个人本地阶段可先跑通，但如果后续真的要给他人使用，后端需要引入密码哈希，例如 BCrypt。这不是前端能解决的问题。

---

## 16. 推荐里程碑

### M1：前端工程底座

完成：

```text
Vite + Vue + TS
Element Plus
Pinia
Router
Axios
.env 单环境
基础布局
404/403
```

验收：

```text
pnpm dev 可启动
路由可访问
App.vue 使用 router-view
```

### M2：Auth 闭环

完成：

```text
登录
注册
退出
刷新恢复当前用户
权限路由
菜单权限
```

验收：

```text
登录成功后能访问 dashboard
刷新页面不丢状态
未登录自动跳 login
无权限跳 403
```

### M3：Department 闭环

完成：

```text
部门列表
新增部门
字段校验
权限菜单控制
```

验收：

```text
能调用 /v1/departments
字段与后端 DTO 一致
```

### M4：Folder 基础闭环

完成：

```text
文件夹树
加载根节点
展开子节点
新增文件夹
重命名
详情
基础编辑
```

验收：

```text
能调用 /v1/folders/tree/root
能调用 /v1/folders/children?parentId=
能调用 create/rename/detail/update
```

### M5：补齐用户和角色管理

前提：后端补用户分页列表和角色列表接口。

完成：

```text
用户列表
用户启停
角色分配
角色撤销
```

---

## 17. 建议补充的后端接口

为了让前端后台系统完整起来，建议后端下一步补这些接口：

### 17.1 用户分页列表

```http
GET /api/v1/users?page=1&size=10&keyword=&status=&deptId=
```

返回：

```ts
PageResponse<User>
```

### 17.2 角色列表

```http
GET /api/v1/roles
```

返回：

```ts
Role[]
```

### 17.3 部门树

```http
GET /api/v1/departments/tree
```

返回：

```ts
DepartmentTreeNode[]
```

### 17.4 folder 后续接口

当前后端文档中规划过，但 Controller 尚未实现的接口：

```text
DELETE /api/v1/folders/{id}
PATCH  /api/v1/folders/{id}/move
POST   /api/v1/folders/{id}/copy
授权管理
文件夹管理员
收藏
审计日志查询
```

这些接口未实现前，前端不要做对应真实功能。

---

## 18. 推荐给 Gemini CLI 的下一条任务提示词

可以直接复制给 Gemini：

```text
你现在在 Windows PowerShell 环境中维护一个 Vue 3 + TypeScript + Vite + Element Plus 项目。

项目是文档管理系统前端，后端是 Spring Boot，接口统一前缀为 /api/v1，前端 .env 中 VITE_API_BASE_URL=/api。

请先只检查并修复前端基础路由和入口文件，不要实现业务页面。

重点检查：
1. src/App.vue 必须只保留 <router-view />
2. src/main.ts 必须 app.use(router)
3. src/router/index.ts 必须 createRouter 并导出 router
4. src/router/routes.ts 必须包含 /login、/register、/dashboard、/403、/404
5. src/router/guards.ts 必须正确安装到 router
6. vite.config.ts 必须配置 @ 指向 src

请不要使用 Linux/macOS 风格命令，不要使用 heredoc，不要使用反斜杠换行。
所有命令请使用 PowerShell 兼容写法，一步一步执行。

修复完成后，请告诉我需要手动访问哪些 URL 验证。
```

---

## 19. 最终建议

你选择 Vue 是合理的。当前项目最需要的是一个轻量、可控、后端接口适配准确的前端底座，而不是复杂模板或重型工程架构。

推荐最终路线：

```text
Vue 3 + TypeScript + Vite + Element Plus + Pinia + Vue Router + Axios
```

当前第一优先级：

```text
路由真正生效
请求层适配 ApiResponse
登录注册跑通
刷新恢复登录态
权限路由跑通
```

第二优先级：

```text
部门管理
文件夹树
文件夹新增/重命名/详情
```

第三优先级：

```text
等后端补齐用户分页、角色列表、文档模块后，再做完整用户管理、角色管理、文档上传下载和预览。
```
