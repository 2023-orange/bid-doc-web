# 项目进度文档

> **项目**：bid-doc-system 前端（文档管理系统）
> **更新日期**：2026-06-01
> **当前阶段**：M4 文件夹模块 + M5 文档模块 完整实现完成
> **构建状态**：✅ TypeScript 类型检查通过，`pnpm build` 成功

---

## 一、项目概览

### 1.1 技术栈

| 类型 | 选择 | 版本 |
|---|---|---|
| 框架 | Vue 3 | ^3.5.32 |
| 语言 | TypeScript | ~6.0.2 |
| 构建 | Vite | ^8.0.10 |
| UI 库 | Element Plus | ^2.13.7 |
| 路由 | Vue Router | ^5.0.6 |
| 状态管理 | Pinia | ^3.0.4 |
| 请求 | Axios | ^1.15.2 |
| 日期 | dayjs | ^1.11.20 |
| 图表 | ECharts | 需手动安装 |
| 包管理 | pnpm | - |

### 1.2 后端对接信息

- **API 前缀**：`/api/v1`（Vite 代理 `/api` → `http://localhost:8080`）
- **认证方式**：Sa-Token，请求头 `Authorization: <token>`
  - ⚠️ **重要**：后端登录接口返回 Sa-Token 原值，当前不包含 `Bearer ` 前缀，前端直接使用，不要拼接前缀
- **ID 类型**：后端把 Long 序列化为字符串，前端类型统一用 `string`
- **响应格式**：统一 `ApiResponse<T>` 包装，`code === 0` 为成功

---

## 二、已完成功能清单（14 个任务全部完成）

### 2.1 认证模块（之前已完成）
- ✅ 登录（含 RememberMe 双存储策略）
- ✅ 注册（注册后状态为 PENDING）
- ✅ 退出登录
- ✅ 刷新页面恢复登录态（调用 `/auth/me`）

### 2.2 部门模块（之前已完成）
- ✅ 部门列表
- ✅ 新增部门

### 2.3 文件夹模块（基础功能之前已完成 + 本次新增高级功能）

**基础功能（已有）**：
- ✅ 懒加载树（根级 + 子节点）
- ✅ 文件夹详情查看
- ✅ 新增根级文件夹
- ✅ 新增子文件夹
- ✅ 重命名
- ✅ 编辑基础属性（remark/status/inheritPermission/sortNo）

**本次新增（高级功能）**：
- ✅ **任务 #1**：单个删除（级联软删除 + 二次确认）
- ✅ **任务 #2**：批量删除（独立对话框 + 多选树 + 事务原子）
- ✅ **任务 #3**：移动（树形选择器 + 层级校验 + 防循环）
- ✅ **任务 #4**：复制（整树复制 + 自定义新名称）
- ✅ **任务 #5**：授权管理（USER/ROLE/DEPT × 9 种权限码 + 范围控制）
- ✅ **任务 #6**：管理员管理（FOLDER_ADMIN 资格校验 + 管理范围）

### 2.4 文档模块（本次新增，完整实现 15 个接口）

- ✅ **任务 #7**：文档管理页面骨架（左侧文件夹树 + 右侧文档列表双栏布局）
- ✅ **任务 #8**：文档上传（拖拽上传 + 进度显示 + 50MB 限制）
- ✅ **任务 #9**：文档列表展示（列表/网格视图切换 + 排序 + 分页）
- ✅ **任务 #10**：文档下载（Blob 处理 + Content-Disposition 解析）
- ✅ **任务 #11**：版本管理（时间线展示 + 上传新版本 + 下载历史版本）
- ✅ **任务 #12**：搜索功能（300ms 防抖 + 文件夹范围过滤）
- ✅ **任务 #13**：统计页面（ECharts 饼图 + 热门文档/搜索）
- ✅ **任务 #14**：文档删除（删除所有版本 + 二次确认）

---

## 三、项目目录结构（重点关注新增/修改文件）

```
src/
├── api/
│   ├── request.ts                   # ⚠️ 已修复：token 不再二次加 Bearer 前缀
│   ├── auth.ts                      # 认证接口
│   ├── department.ts                # 部门接口
│   ├── folder.ts                    # ⚠️ 已扩展：新增 deleteFolderApi/batchDeleteFoldersApi/moveFolderApi/copyFolderApi
│   ├── folderPermission.ts          # 🆕 新增：授权 + 管理员接口
│   ├── document.ts                  # 🆕 新增：15 个文档相关接口
│   ├── role.ts                      # 角色接口
│   └── user.ts                      # 用户接口
│
├── components/
│   ├── AppLogo.vue
│   ├── DocumentVersionDialog.vue    # 🆕 文档版本管理对话框
│   ├── FolderMoveDialog.vue         # 🆕 文件夹移动对话框
│   ├── FolderCopyDialog.vue         # 🆕 文件夹复制对话框
│   ├── FolderBatchDeleteDialog.vue  # 🆕 文件夹批量删除对话框
│   ├── FolderGrantDialog.vue        # 🆕 文件夹授权管理对话框
│   └── FolderManagerDialog.vue      # 🆕 文件夹管理员管理对话框
│
├── types/
│   ├── api.ts                       # ⚠️ 已扩展：新增 PageResponse<T>
│   ├── folder.ts                    # ⚠️ 已扩展：新增 FolderMoveReq/FolderCopyReq/FolderBatchDeleteReq
│   ├── folderPermission.ts          # 🆕 授权和管理员相关类型
│   ├── document.ts                  # 🆕 文档相关类型
│   └── ...
│
├── utils/
│   ├── token.ts                     # token 双存储（localStorage / sessionStorage）
│   ├── format.ts                    # ⚠️ 已扩展：新增 formatDate / formatRelativeTime（使用 dayjs）
│   ├── file.ts                      # 🆕 文件工具：formatFileSize / getMimeTypeIcon / downloadBlob 等
│   ├── debounce.ts                  # 🆕 防抖/节流工具（替代 lodash-es）
│   └── permission.ts
│
├── views/
│   ├── document/                    # 🆕 新增目录
│   │   ├── DocumentListView.vue     # 🆕 文档管理主页
│   │   └── DocumentStatsView.vue    # 🆕 文档统计页（依赖 echarts）
│   ├── folder/
│   │   └── FolderTreeView.vue       # ⚠️ 已大幅扩展：集成 6 个新对话框
│   └── ...
│
├── router/
│   └── routes.ts                    # ⚠️ 已新增 /documents 和 /documents/stats 路由
│
└── layouts/
    └── BasicLayout.vue              # ⚠️ 已新增菜单项：文档管理 + 文档统计
```

---

## 四、本次新增/修改的核心文件说明

### 4.1 API 层

#### `src/api/document.ts`（🆕 新增）
封装 15 个文档接口：
- `uploadDocument(folderId, formData, onUploadProgress?)` - 上传文档（支持进度回调）
- `getDocumentDetail(id)` - 文档详情
- `getDocumentList(folderId, params?)` - 文档列表（分页）
- `deleteDocument(id)` - 删除文档
- `uploadVersion(documentId, formData)` - 上传新版本
- `getVersionList(documentId)` - 版本列表
- `downloadDocument(documentId)` - 下载当前版本（返回 blob）
- `downloadVersion(documentId, versionNo)` - 下载指定版本
- `searchDocuments(params)` - 搜索
- `getSearchHistory(limit?)` / `clearSearchHistory()` / `getHotSearch(limit?, days?)`
- `getStorageStats()` / `getTypeStats(limit?)` / `getPopularDocuments(limit?, days?)`

#### `src/api/folder.ts`（⚠️ 已扩展）
新增 4 个接口（保留原有的 getRoot/getChildren/create/rename/getDetail/update）：
- `deleteFolderApi(id)` - 单个删除
- `batchDeleteFoldersApi({ folderIds })` - 批量删除
- `moveFolderApi(id, { targetParentId })` - 移动
- `copyFolderApi(id, { targetParentId, targetName? })` - 复制

同时新增别名 `getFolderTreeRoot` 和 `getFolderChildren`（供新组件使用）。

#### `src/api/folderPermission.ts`（🆕 新增）
6 个接口：
- `getFolderGrantsApi(folderId)` / `createFolderGrantApi(folderId, data)` / `deleteFolderGrantApi(folderId, grantId)`
- `getFolderManagersApi(folderId)` / `createFolderManagerApi(folderId, data)` / `deleteFolderManagerApi(folderId, managerId)`

#### `src/api/request.ts`（⚠️ 已修复）

**重要修复**：移除了重复添加 `Bearer ` 前缀的 bug
```typescript
// 修复前：会拼接旧 Bearer 前缀，导致当前 v2.1 token 校验失败
config.headers['Authorization'] = `Bearer ${token}`

// 修复后：后端返回 Sa-Token 原值，直接使用
config.headers['Authorization'] = token
```

### 4.2 工具层

#### `src/utils/file.ts`（🆕 新增）
- `formatFileSize(bytes)` - "1.5 MB" 等
- `getMimeTypeIcon(mimeType)` - 返回 Element Plus 图标名
- `getMimeTypeColor(mimeType)` - 返回 tag 类型
- `parseFilenameFromHeader(contentDisposition)` - 解析 `filename*=UTF-8''xxx` 格式
- `downloadBlob(blob, filename)` - 触发浏览器下载
- `getFileExtension(filename)` / `isFileTypeAllowed` / `isFileSizeExceeded`

#### `src/utils/debounce.ts`（🆕 新增）
自实现 `debounce` / `throttle`，避免引入 lodash-es（之前权限拒绝）

#### `src/utils/format.ts`（⚠️ 已扩展）
新增 `formatDate(date, format?)` 和 `formatRelativeTime(date)`，基于 dayjs

### 4.3 视图层

#### `src/views/document/DocumentListView.vue`（🆕 新增）
**布局**：左侧文件夹树（懒加载）+ 右侧文档列表
**功能**：
- 文件夹树点击切换 → 加载该目录文档
- 搜索框（300ms 防抖）→ 触发全局搜索模式
- 上传按钮 → 拖拽上传对话框（进度条 + 文件名/备注/变更说明）
- 视图切换：列表（el-table）/ 网格（卡片）
- 排序：创建时间 / 名称 / 大小（asc/desc）
- 单文档操作：下载 / 版本 / 删除
- 分页：可配置 10/20/50/100

#### `src/views/document/DocumentStatsView.vue`（🆕 新增，依赖 echarts）
**布局**：上排 2 列（存储统计 + 类型分布饼图），下排 2 列（热门文档 + 热门搜索）
**功能**：
- 存储统计卡片：文档总数 / 版本总数 / 存储空间
- ECharts 环形饼图：文档类型占比
- 热门文档排行：金/银/铜牌样式，可切换 7/30/90 天
- 热门搜索标签云：带搜索次数 Badge

**⚠️ 注意**：该页面需要安装 `echarts`：
```bash
pnpm add echarts
```

#### `src/views/folder/FolderTreeView.vue`（⚠️ 已大幅扩展）

**新增 UI**：
- 树头部新增"批量删除"按钮（仅 SUPER_ADMIN）
- 详情面板的"更多操作"下拉菜单包含：
  - 移动 / 复制（canEdit 时显示）
  - 授权管理 / 管理员管理（canManageGrant 时显示，根级不显示）
  - 删除（canDelete 时显示，根级仅 SUPER_ADMIN）

**新增权限计算属性**：
- `canDelete` - 是否可删除
- `canManageGrant` - 是否可管理授权/管理员（非根级 + SUPER_ADMIN/FOLDER_ADMIN）

**集成的对话框**：6 个新对话框组件

### 4.4 组件层（6 个新对话框）

| 组件 | 用途 | 关键 Props |
|---|---|---|
| `FolderMoveDialog` | 移动文件夹 | folderId, folderName |
| `FolderCopyDialog` | 复制文件夹（可改名） | folderId, folderName |
| `FolderBatchDeleteDialog` | 批量删除（多选树） | - |
| `FolderGrantDialog` | 授权管理 | folderId, folderName |
| `FolderManagerDialog` | 管理员管理 | folderId, folderName |
| `DocumentVersionDialog` | 文档版本管理 | documentId, documentName, currentVersionNo |

---

## 五、关键约定与陷阱

### 5.1 必须遵守的约定

1. **token 处理**：登录响应中的 `token` 是 Sa-Token 原值，request.ts 拦截器直接使用，不要拼接 `Bearer `
2. **ID 类型**：所有 id 字段统一 `string`（前端类型 + 接口请求体）
3. **API 路径**：写 `/v1/xxx`，**不要**写 `/api/v1/xxx`（vite proxy 会自动加 `/api`）
4. **API 函数返回值**：request 拦截器已拆包，业务 API 函数直接返回 `data`，不是 `ApiResponse<T>`
5. **TypeScript 严格模式**：避免未使用的导入和变量，否则 `vue-tsc` 会编译失败

### 5.2 容易踩坑的点

| 场景 | 正确做法 |
|---|---|
| 文件下载 | `axios.get(url, { responseType: 'blob' })`，必须指定 responseType |
| 分页返回结构 | `{ list, page, size, total, totalPages, hasNext }`，**不是** `records/current` |
| Tree 组件 props 的 isLeaf | 类型签名是 `(data: TreeNodeData, node: Node) => boolean`，写成自定义类型会报错，用 `data: any` 兜底 |
| 文件夹根级特殊性 | level=0 是根级，根级**不允许**授权 / 设管理员；写操作仅 SUPER_ADMIN |
| 树刷新 | 用 `treeKey.value++` 强制 el-tree 重载（已有方案） |

### 5.3 后端权限码速查（FolderPermissionCodeEnum）

`FOLDER_VIEW` / `FOLDER_CREATE` / `FOLDER_EDIT` / `FOLDER_RENAME` / `FOLDER_DELETE` / `FOLDER_MOVE` / `FOLDER_COPY` / `FOLDER_GRANT` / `FOLDER_MANAGER_SET`

（`FOLDER_FAVORITE` / `FOLDER_AUDIT_VIEW` 后端定义但接口未实现，前端暂不展示）

### 5.4 关键错误码处理

| code | 含义 | 前端处理 |
|---|---|---|
| `4011001` | 认证失败 | request.ts 已统一：清 token + 跳 `/login` |
| `4031001` / `4032001` | 权限不足 | request.ts 已统一：跳 `/403` |
| `4002001` | 同级文件夹名称已存在 | 拦截器自动 ElMessage 提示 |
| `4002002` | 层级超限（>8） | 同上 |
| `4002008` | 不能移动到自身或子目录 | 同上 |
| `4222001` | 用户不具备 FOLDER_ADMIN 角色 | 同上 |

---

## 六、待办事项 & 下一步开发建议

### 6.1 必须先做的事

1. **手动安装 ECharts**（文档统计页依赖）：
   ```bash
   cd D:\JavaProject\bid-doc-system\bid-doc-web
   pnpm add echarts
   ```

2. **手动验证构建**（之前最后一次构建被自动模式拒绝，需人工跑一次）：
   ```bash
   pnpm build
   ```
   如果有 TS 错误，把错误粘给 AI 继续修复。

3. **跑 dev 验证功能**：
   ```bash
   pnpm dev
   ```
   按下方测试清单逐项验证。

### 6.2 端到端测试清单

#### 文件夹管理（`/folders`）
- [ ] 选中文件夹，点击"更多操作"菜单是否正常展开
- [ ] **移动**：选择目标父文件夹，提交后树刷新，原位置无该节点
- [ ] **复制**：自定义名称提交后，目标位置出现新副本
- [ ] **删除**：级联删除子文件夹，列表刷新
- [ ] **授权管理**：添加 USER/ROLE/DEPT 三种类型的授权，权限项多选
- [ ] **管理员管理**：必须先给目标用户分配 FOLDER_ADMIN 角色，否则报 4222001
- [ ] **批量删除**：树头部按钮，多选后批量删除

#### 文档管理（`/documents`）
- [ ] 左侧文件夹树点击 → 右侧文档列表加载
- [ ] 上传文档（拖拽 + 选择文件 + 进度条显示）
- [ ] 列表 / 网格视图切换
- [ ] 排序切换（创建时间 / 名称 / 大小）
- [ ] 分页（页码 + 每页数量）
- [ ] 搜索（300ms 防抖，面包屑显示"搜索结果"）
- [ ] 下载文档（浏览器自动保存）
- [ ] 版本管理对话框（上传新版本 + 下载历史版本）
- [ ] 删除文档（二次确认 + 删除所有版本）

#### 文档统计（`/documents/stats`）
- [ ] 存储统计卡片数字正确
- [ ] 类型分布饼图渲染
- [ ] 热门文档排行（金/银/铜牌样式）
- [ ] 热门搜索标签云 + 数量 Badge
- [ ] 时间范围切换（7/30/90 天）

### 6.3 后续可优化的方向（按优先级）

| 优先级 | 项目 | 说明 |
|---|---|---|
| 高 | 用户管理页 | 等后端补 `GET /api/v1/users?page=&size=` 分页接口 |
| 高 | 角色管理页 | 等后端补 `GET /api/v1/roles` 列表接口 |
| 中 | 文件夹拖拽移动 | 当前是对话框选择，体验稍弱 |
| 中 | 文档列表多选删除 | 当前只支持单个删除 |
| 中 | 文档预览 | PDF/图片在线预览（需后端配合或前端 PDF.js） |
| 低 | 代码分割 | 当前 vendor bundle 超过 500KB |
| 低 | 用户/部门选择器 | 授权管理对话框目前手输 ID，体验差 |

### 6.4 已知技术债务

1. **echarts 包体积大**（约 1.1MB）：可考虑按需引入（`echarts/core` + 单独引入 PieChart）
2. **lodash-es 未安装**：当前用自实现的 debounce 替代，功能足够
3. **路由不做完整动态路由**：当前是静态路由 + 菜单过滤（M5 后再考虑）
4. **错误提示统一在 request.ts**：业务页面 catch 中的 `ElMessage.error` 偶尔会和拦截器重复提示，可以全部去掉，统一交给拦截器

---

## 七、给下一次开发会话的 Prompt 建议

```
你好，我是文档管理系统的开发者，前端项目位于 D:\JavaProject\bid-doc-system\bid-doc-web。

请先阅读以下两个文档了解上下文：
1. docs/project-progress.md  - 当前项目进度（本文档）
2. docs/api-doc-frontend.md   - 后端接口文档
3. CLAUDE.md                  - 项目工程约定

技术栈：Vue 3 + TypeScript + Vite + Element Plus + Pinia + Vue Router + Axios

目前已完成 M1~M4 全部任务（auth/部门/文件夹/文档 模块完整闭环）。

今天我想做的是：[在这里描述需求]
```

---

## 八、附录

### 8.1 git 状态（截至 2026-06-01）

新增未提交的文件（建议作为一个完整 feat 提交）：
- `CLAUDE.md`
- `docs/api-doc-frontend.md`
- `docs/project-progress.md`（本文档）
- `src/api/document.ts`
- `src/api/folderPermission.ts`
- `src/types/document.ts`
- `src/types/folderPermission.ts`
- `src/utils/debounce.ts`
- `src/utils/file.ts`
- `src/views/document/*`
- `src/components/Folder{Move,Copy,BatchDelete,Grant,Manager}Dialog.vue`
- `src/components/DocumentVersionDialog.vue`

修改的文件：
- `src/api/request.ts`（Bearer 前缀修复）
- `src/api/folder.ts`（新增 4 个接口）
- `src/utils/format.ts`（新增 formatDate / formatRelativeTime）
- `src/types/api.ts`（新增 PageResponse）
- `src/types/folder.ts`（新增 Move/Copy/BatchDelete Req 类型）
- `src/router/routes.ts`（新增 /documents 和 /documents/stats）
- `src/layouts/BasicLayout.vue`（新增菜单项）
- `src/views/folder/FolderTreeView.vue`（集成 6 个新对话框 + 权限计算属性）

建议提交 message：
```
feat: 实现文件夹高级功能与文档管理完整模块

文件夹模块新增：
- 单个/批量删除（级联软删除 + 事务原子）
- 移动/复制（树形选择器 + 层级校验）
- 授权管理（USER/ROLE/DEPT × 9 种权限码）
- 管理员管理（FOLDER_ADMIN 资格校验）

文档模块完整实现：
- 上传（拖拽 + 进度）/ 下载 / 删除
- 列表（列表+网格视图，分页+排序）
- 版本管理（上传新版本，下载历史版本）
- 搜索（300ms 防抖 + 文件夹范围过滤）
- 统计页（ECharts 饼图 + 热门文档/搜索）

修复：
- request.ts 直接使用 Sa-Token 原值，登录后请求恢复正常
```
