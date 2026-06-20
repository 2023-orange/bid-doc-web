# 项目工作台详情页前端实现文档

> **实现日期**: 2026-06-21  
> **后端接口版本**: v2.4  
> **实现状态**: ✅ 已完成核心结构

---

## 1. 概述

根据后端项目工作台详情接口规范，将原有的项目详情页改造为"顶部项目摘要 + Tab工作区"的工作台型详情页。项目作为项目级容器，聚合文件模块和审批工作流模块，默认服务系统管理员，兼容项目负责人、资料负责人和普通成员的权限视角。

---

## 2. 核心改动

### 2.1 类型定义 (`src/types/project.ts`)

新增以下工作台相关类型：

| 类型 | 说明 |
|------|------|
| `ProjectWorkbenchDetail` | 工作台详情主结构 |
| `ProjectWorkbenchSummary` | 项目摘要（顶部展示） |
| `ProjectWorkbenchBasicInfo` | 项目基本信息 |
| `ProjectWorkbenchOrganization` | 组织信息（部门、负责人、参与人数） |
| `ProjectWorkbenchChecklistStats` | 清单统计数据 |
| `ProjectWorkbenchRiskSummary` | 风险提示汇总 |
| `ProjectWorkbenchMemberResponsibility` | 成员职责信息 |
| `ProjectWorkbenchChecklistItem` | 清单项（工作台简化版） |
| `ProjectWorkbenchFile` | 项目文件 |
| `ProjectWorkbenchApprovalSummary` | 审批聚合信息 |
| `ProjectWorkbenchArchiveRecord` | 归档记录 |
| `ProjectWorkbenchOperationLog` | 操作日志 |
| `ProjectWorkbenchTab` | Tab标签页定义 |

### 2.2 API接口 (`src/api/project.ts`)

新增工作台详情接口：

```typescript
export const getProjectWorkbenchApi = (id: string): Promise<ProjectWorkbenchDetail>
```

调用后端接口：`GET /api/v1/projects/{id}/workbench`

### 2.3 视图组件 (`src/views/project/ProjectDetailView.vue`)

#### 页面结构

```
项目工作台页面
├── 顶部项目摘要卡片
│   ├── 标题栏（项目名称、状态标签、只读标识、返回按钮）
│   ├── 统计卡片（项目编号、阶段、截止时间、完成率、风险数）
│   └── 风险提示区（高、中、低风险聚合展示）
└── Tab工作区（8个标签页）
    ├── 概览
    ├── 项目基本信息
    ├── 成员职责
    ├── 资料清单
    ├── 项目文件
    ├── 关联审批
    ├── 归档记录
    └── 操作日志
```

#### Tab页详细说明

**1. 概览**
- 组织信息：归属部门、事业部、项目负责人、资料负责人、参与人数
- 清单统计：总数、已完成、待收集、待审核、需补充、已归档、已逾期、绑定资料数

**2. 项目基本信息**
- 展示项目编号、名称、招标单位、类型、阶段、状态、投标截止时间、备注
- 非只读模式下提供"编辑"按钮

**3. 成员职责**
- 表格展示成员姓名、角色、分配清单数、已完成数、完成率
- 非只读模式下提供"添加成员"和"移除"功能

**4. 资料清单**
- 表格展示清单项名称、状态、负责人、截止时间、已绑定资料数
- 逾期项目用红色标注
- 非只读模式下提供"生成清单"、"分配负责人"、"绑定资料"、"提交审批"功能
- **关键作用**：资料清单是项目与文件模块的连接桥梁

**5. 项目文件**
- 表格展示文件名、文件夹路径、版本、类型、大小、更新时间
- 提供"查看文件夹"和"查看"文档功能

**6. 关联审批**
- 表格展示业务标题、业务模块、实例状态、提交人、当前节点、当前处理人、提交时间
- 提供"查看详情"跳转到审批模块
- **重要原则**：仅聚合展示，不复制审批模块的处理能力，审批处理需跳转到审批模块

**7. 归档记录**
- 表格展示归档编号、归档人、归档时间、清单完成情况、固化资料数
- 提供"查看快照"功能

**8. 操作日志**
- 表格展示操作人、操作类型、操作对象、操作详情、操作时间

---

## 3. 权限控制

### 3.1 只读模式

已归档项目返回 `summary.readOnly=true`，前端自动隐藏以下写操作：
- 编辑项目基本信息
- 添加/移除成员
- 生成清单
- 分配清单负责人
- 绑定资料
- 提交审批

### 3.2 权限视角

后端根据用户身份返回不同数据：
- **超级管理员**：可查看全部项目
- **项目成员**：可查看自己参与的项目
- **清单责任人**：即使不是项目成员，也可查看被分配责任清单所在项目（但不因此获得成员维护或项目管理权限）

---

## 4. 样式设计

### 4.1 统计卡片

- 使用网格布局，自适应响应式
- 悬停效果：向上移动2px + 阴影增强
- 渐变背景：
  - 高亮卡片（完成率）：蓝色渐变 `#e0f2fe → #dbeafe`
  - 警告卡片（风险数 > 0）：黄色渐变 `#fef3c7 → #fde68a`

### 4.2 风险提示

使用 Element Plus `<el-alert>` 组件：
- HIGH 风险：`type="error"`
- MEDIUM 风险：`type="warning"`
- LOW 风险：`type="info"`

### 4.3 状态标签

#### 项目状态
- NORMAL: `type="success"`
- PAUSED: `type="warning"`
- ARCHIVED: `type="info"`
- CANCELLED/DELETED: `type="danger"`

#### 清单状态
- PENDING_COLLECT: `type="info"`
- PENDING_REVIEW: `type="warning"`
- COMPLETE: `type="success"`
- NEED_SUPPLEMENT: `type="danger"`
- ARCHIVED: 默认

#### 审批状态
- PENDING: `type="warning"`
- APPROVED: `type="success"`
- REJECTED: `type="danger"`
- WITHDRAWN/CANCELLED: `type="info"`

---

## 5. 术语规范

**重要**：前端文案严格遵循以下术语：

| 正确术语 | 禁止使用 |
|---------|---------|
| 项目基本信息 | 项目信息、基础信息 |
| 关联审批 | 流程状态、审批流程 |
| 资料清单 | 清单、文件清单 |
| 成员职责 | 成员列表、项目成员 |

**注意**：不要在项目详情中使用"流程状态"来描述审批聚合区。

---

## 6. 待完善功能

以下功能当前显示提示信息，待后续完善：

### 6.1 项目基本信息
- [ ] 编辑项目功能（需要表单对话框）

### 6.2 成员职责
- [ ] 添加成员功能（需要成员选择器）
- [x] 移除成员功能（已实现）

### 6.3 资料清单
- [x] 生成清单功能（已实现）
- [ ] 分配负责人功能（需要负责人选择器 + 截止时间设置）
- [ ] 绑定资料功能（需要资料选择对话框）
- [ ] 提交审批功能（需要审批提交对话框）

### 6.4 项目文件
- [ ] 查看文件夹功能（需要跳转到文件夹模块，传递folderId）
- [ ] 查看文档功能（需要跳转到文档详情页）

### 6.5 关联审批
- [ ] 查看审批详情功能（需要跳转到审批详情页）

### 6.6 归档记录
- [ ] 查看归档快照功能（需要跳转到归档快照详情页）

---

## 7. 技术要点

### 7.1 数据规范化

所有后端返回的数据在类型定义中已明确：
- Long 主键：字符串形式（`"2058217319302139906"`）
- 日期时间：ISO-8601 带时区（`"2026-05-24T00:03:20.123456Z"`）

### 7.2 错误处理

工作台接口调用失败时：
- 显示错误提示：`ElMessage.error('加载项目工作台失败')`
- 控制台输出错误详情
- 页面保持可用，不崩溃

### 7.3 性能优化

- 首次加载仅调用一次工作台接口，获取全量数据
- Tab切换无需重新请求数据
- 操作后需要刷新数据时调用 `fetchWorkbench()` 重新加载

---

## 8. 测试建议

### 8.1 功能测试

1. **权限测试**
   - 超级管理员查看任意项目
   - 项目成员查看自己参与的项目
   - 清单责任人查看被分配清单的项目
   - 非成员访问项目（应返回权限错误）

2. **只读模式测试**
   - 已归档项目所有写操作按钮隐藏
   - 正常项目写操作按钮正常显示

3. **数据展示测试**
   - 空数据展示（无成员、无清单、无文件、无审批、无归档、无日志）
   - 风险提示正确显示
   - 逾期清单红色标注
   - 状态标签颜色正确

### 8.2 交互测试

1. **Tab切换**
   - 切换流畅无延迟
   - 数据正确展示
   
2. **操作反馈**
   - 生成清单成功提示
   - 移除成员确认对话框
   - 操作失败错误提示

### 8.3 样式测试

1. **响应式布局**
   - 桌面端：统计卡片网格布局
   - 移动端：统计卡片单列布局
   
2. **悬停效果**
   - 统计卡片悬停向上移动 + 阴影
   - 操作按钮悬停状态

---

## 9. 对接说明

### 9.1 后端接口对接

后端接口：`GET /api/v1/projects/{id}/workbench`

**响应结构**：完全匹配 `ProjectWorkbenchDetail` 类型定义

**已确认对接的字段**：
- ✅ summary（摘要信息）
- ✅ basicInfo（基本信息）
- ✅ organization（组织信息）
- ✅ checklistStats（清单统计）
- ✅ riskSummaries（风险提示）
- ✅ memberResponsibilities（成员职责）
- ✅ checklist（清单项）
- ✅ projectFiles（项目文件）
- ✅ approvalSummaries（审批聚合）
- ✅ archiveRecords（归档记录）
- ✅ operationLogs（操作日志）
- ✅ tabs（Tab标签页定义）

### 9.2 依赖的其他接口

以下接口已在前端定义，待后续功能完善时对接：

- `POST /api/v1/projects/{projectId}/checklist/generate?templateId={templateId}` - 生成清单
- `DELETE /api/v1/projects/{id}/members/{userId}` - 移除成员
- `PATCH /api/v1/projects/{projectId}/checklist/items/{itemId}/owner` - 分配负责人
- `POST /api/v1/projects/{projectId}/checklist/items/{itemId}/documents` - 绑定资料
- `POST /api/v1/projects/{projectId}/checklist/items/{itemId}/approval/submit` - 提交清单项审批

---

## 10. 文件清单

本次改造涉及的文件：

| 文件路径 | 说明 | 状态 |
|---------|------|------|
| `src/types/project.ts` | 项目类型定义（新增工作台相关类型） | ✅ 新建 |
| `src/api/project.ts` | 项目API接口（新增工作台详情接口） | ✅ 新建 |
| `src/views/project/ProjectDetailView.vue` | 项目详情页（重构为工作台型） | ✅ 重写 |
| `src/views/project/ProjectDetailView.vue.backup` | 原项目详情页备份 | ✅ 备份 |

---

## 11. 后续优化方向

1. **功能完善**
   - 补充待完善功能（见第6节）
   - 添加筛选、排序、分页功能

2. **交互优化**
   - 添加骨架屏加载效果
   - 优化空状态提示
   - 添加刷新按钮

3. **性能优化**
   - Tab页懒加载（首次切换时才渲染）
   - 大量数据虚拟滚动

4. **体验优化**
   - 添加面包屑导航
   - 添加快捷操作入口
   - 优化移动端展示

---

## 12. 参考文档

- [后端接口文档](../bid-doc-system-workflow-test/docs/handoffs/api-doc-frontend.md) - 第17.10节
- [项目管理改造计划](用户提供的计划文档)

---

**文档维护人**: Claude Opus 4.6  
**最后更新**: 2026-06-21
