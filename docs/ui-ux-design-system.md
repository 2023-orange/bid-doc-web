# 招投标文档管理系统 - UI/UX 设计系统

> **项目**: bid-doc-system  
> **类型**: 企业级后台管理系统  
> **更新日期**: 2026-06-21  
> **适用范围**: Vue 3 + Element Plus

---

## 1. 设计原则

### 1.1 核心原则

**专业性优先** - 企业内部工具，强调效率和可靠性，避免过度装饰
- ✅ 清晰的信息层级
- ✅ 高密度信息展示
- ✅ 快速扫描和定位
- ❌ 营销风格的大图 hero
- ❌ 装饰性动画和渐变
- ❌ emoji 作为功能图标

**长期使用舒适** - 用户每天使用 4-8 小时
- ✅ 中性配色，护眼
- ✅ 合理的留白和间距
- ✅ 一致的交互模式
- ❌ 高对比度刺激色
- ❌ 频繁的视觉干扰

**信息密集可控** - 表格、表单、权限提示多
- ✅ 清晰的视觉分组
- ✅ 状态标签易识别
- ✅ 权限提示明确
- ❌ 信息过载无层级
- ❌ 状态色混淆

---

## 2. 配色方案

### 2.1 主色系统

**主色 (Primary)** - 品牌色，用于主要操作和强调
```css
--el-color-primary: #409EFF;        /* Element Plus 默认蓝 */
--el-color-primary-light-3: #79bbff;
--el-color-primary-light-5: #a0cfff;
--el-color-primary-light-7: #c6e2ff;
--el-color-primary-light-9: #ecf5ff;
--el-color-primary-dark-2: #337ecc;
```

**辅助色 (Secondary)** - 次要操作和辅助信息
```css
--color-secondary: #909399;         /* 中性灰 */
--color-secondary-light: #C0C4CC;
--color-secondary-dark: #606266;
```

### 2.2 状态色系统

**成功 (Success)** - 完成、启用、通过
```css
--el-color-success: #67C23A;
--el-color-success-light: #e1f3d8;
--el-color-success-dark: #529b2e;
```

**警告 (Warning)** - 待处理、需注意
```css
--el-color-warning: #E6A23C;
--el-color-warning-light: #faecd8;
--el-color-warning-dark: #b88230;
```

**危险 (Danger)** - 错误、删除、拒绝
```css
--el-color-danger: #F56C6C;
--el-color-danger-light: #fde2e2;
--el-color-danger-dark: #c45656;
```

**信息 (Info)** - 中性提示、禁用
```css
--el-color-info: #909399;
--el-color-info-light: #e9e9eb;
--el-color-info-dark: #73767a;
```

### 2.3 中性色系统

**文本色**
```css
--el-text-color-primary: #303133;    /* 主要文本 */
--el-text-color-regular: #606266;    /* 常规文本 */
--el-text-color-secondary: #909399;  /* 次要文本 */
--el-text-color-placeholder: #C0C4CC; /* 占位符 */
--el-text-color-disabled: #C0C4CC;   /* 禁用文本 */
```

**边框色**
```css
--el-border-color: #DCDFE6;          /* 一级边框 */
--el-border-color-light: #E4E7ED;    /* 二级边框 */
--el-border-color-lighter: #EBEEF5;  /* 三级边框 */
--el-border-color-extra-light: #F2F6FC; /* 四级边框 */
```

**背景色**
```css
--el-bg-color: #FFFFFF;              /* 基础白 */
--el-bg-color-page: #F2F3F5;         /* 页面背景 */
--el-bg-color-overlay: #FFFFFF;      /* 浮层背景 */
--el-fill-color-blank: #FFFFFF;      /* 空白填充 */
--el-fill-color: #F0F2F5;            /* 填充 */
--el-fill-color-light: #F5F7FA;      /* 浅填充 */
--el-fill-color-lighter: #FAFAFA;    /* 更浅填充 */
--el-fill-color-extra-light: #FAFCFF; /* 极浅填充 */
--el-fill-color-dark: #EBEDF0;       /* 深填充 */
--el-fill-color-darker: #E6E8EB;     /* 更深填充 */
```

### 2.4 业务场景色

**项目状态**
```css
--color-project-normal: #67C23A;     /* 正常 */
--color-project-paused: #E6A23C;     /* 暂停 */
--color-project-archived: #909399;   /* 归档 */
--color-project-cancelled: #F56C6C;  /* 取消 */
```

**清单状态**
```css
--color-checklist-pending: #409EFF;  /* 待收集 */
--color-checklist-review: #E6A23C;   /* 待审核 */
--color-checklist-complete: #67C23A; /* 已完成 */
--color-checklist-supplement: #F56C6C; /* 需补充 */
--color-checklist-archived: #909399; /* 已归档 */
```

**审批状态**
```css
--color-approval-pending: #E6A23C;   /* 待处理 */
--color-approval-approved: #67C23A;  /* 已通过 */
--color-approval-rejected: #F56C6C;  /* 已拒绝 */
--color-approval-withdrawn: #909399; /* 已撤回 */
```

---

## 3. 间距规范

### 3.1 基础间距

采用 8px 网格系统，所有间距为 4 的倍数：

```css
--spacing-xs: 4px;    /* 极小间距 - 紧密元素 */
--spacing-sm: 8px;    /* 小间距 - 图标文字 */
--spacing-md: 12px;   /* 中间距 - 表单项 */
--spacing-base: 16px; /* 基础间距 - 组件内部 */
--spacing-lg: 20px;   /* 大间距 - 组件之间 */
--spacing-xl: 24px;   /* 特大间距 - 区块分隔 */
--spacing-2xl: 32px;  /* 超大间距 - 页面区域 */
--spacing-3xl: 48px;  /* 巨大间距 - 主要分区 */
```

### 3.2 布局间距

**页面容器**
```css
--page-padding-x: 20px;  /* 页面水平内边距 */
--page-padding-y: 20px;  /* 页面垂直内边距 */
```

**卡片间距**
```css
--card-padding: 20px;    /* 卡片内边距 */
--card-gap: 16px;        /* 卡片之间间距 */
```

**表单间距**
```css
--form-item-gap: 16px;   /* 表单项垂直间距 */
--form-label-width: 100px; /* 表单标签宽度 */
```

**表格间距**
```css
--table-padding: 12px;   /* 表格单元格内边距 */
--table-header-height: 48px; /* 表头高度 */
--table-row-height: 48px;    /* 行高 */
```

---

## 4. 字体规范

### 4.1 字体族

```css
--font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', 
                     'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 
                     'Helvetica Neue', Helvetica, Arial, sans-serif;
--font-family-mono: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', 
                     Consolas, 'Courier New', monospace;
```

### 4.2 字号系统

```css
--font-size-extra-large: 20px;  /* 页面标题 */
--font-size-large: 18px;        /* 区块标题 */
--font-size-medium: 16px;       /* 卡片标题 */
--font-size-base: 14px;         /* 正文/表单 */
--font-size-small: 13px;        /* 辅助文字 */
--font-size-extra-small: 12px;  /* 次要信息 */
```

### 4.3 字重

```css
--font-weight-bold: 600;        /* 强调标题 */
--font-weight-medium: 500;      /* 次级标题 */
--font-weight-normal: 400;      /* 正文 */
--font-weight-light: 300;       /* 辅助文字 */
```

### 4.4 行高

```css
--line-height-tight: 1.2;       /* 标题 */
--line-height-base: 1.5;        /* 正文 */
--line-height-relaxed: 1.6;     /* 长文本 */
```

---

## 5. 组件规范

### 5.1 按钮 (Button)

**尺寸**
- `large`: 高度 40px，padding 19px 15px
- `default`: 高度 32px，padding 8px 15px
- `small`: 高度 24px，padding 5px 11px

**类型优先级**
1. **Primary** - 主要操作（新增、保存、确认）
2. **Success** - 成功确认（通过审批）
3. **Warning** - 警告操作（暂停、重置）
4. **Danger** - 危险操作（删除、拒绝）
5. **Default** - 次要操作（取消、关闭）
6. **Text** - 轻量操作（查看详情、展开）

**使用原则**
- 一个页面/对话框只有 1 个 Primary 按钮
- 危险操作必须二次确认
- 批量操作放在表格上方工具栏
- 行内操作使用 Text 或 Link 类型

### 5.2 表单 (Form)

**布局模式**
```vue
<!-- 标准表单：label-width 100px -->
<el-form :model="form" label-width="100px">
  <el-form-item label="项目名称" prop="name">
    <el-input v-model="form.name" />
  </el-form-item>
</el-form>

<!-- 紧凑表单：label-width 80px -->
<el-form :model="form" label-width="80px" size="small">
  ...
</el-form>
```

**校验规则**
- 必填项：label 加红色星号 `*`
- 实时校验：失焦时触发
- 错误提示：表单项下方红色文字
- 提交前：统一校验并滚动到第一个错误

### 5.3 表格 (Table)

**基础配置**
```vue
<el-table
  :data="tableData"
  stripe
  border
  height="600"
  :default-sort="{ prop: 'createdAt', order: 'descending' }"
>
  <!-- 多选 -->
  <el-table-column type="selection" width="55" fixed="left" />
  
  <!-- 序号 -->
  <el-table-column type="index" label="序号" width="60" />
  
  <!-- 数据列 -->
  <el-table-column prop="name" label="名称" min-width="200" show-overflow-tooltip />
  
  <!-- 操作列 -->
  <el-table-column label="操作" width="200" fixed="right">
    <template #default="{ row }">
      <el-button type="text" size="small" @click="handleView(row)">查看</el-button>
      <el-button type="text" size="small" @click="handleEdit(row)">编辑</el-button>
      <el-button type="text" size="small" @click="handleDelete(row)">删除</el-button>
    </template>
  </el-table-column>
</el-table>
```

**表格工具栏**
```
[批量删除] [导出] ... [搜索框] [筛选] [刷新]
```

**分页器**
```vue
<el-pagination
  v-model:current-page="pagination.page"
  v-model:page-size="pagination.size"
  :page-sizes="[10, 20, 50, 100]"
  :total="pagination.total"
  layout="total, sizes, prev, pager, next, jumper"
  @size-change="handleSizeChange"
  @current-change="handlePageChange"
/>
```

### 5.4 标签 (Tag)

**状态标签映射**

| 业务状态 | Element Plus Type | 示例 |
|---------|------------------|------|
| 正常/启用/完成 | `success` | <el-tag type="success">正常</el-tag> |
| 待处理/待审核 | `warning` | <el-tag type="warning">待审核</el-tag> |
| 失败/拒绝/删除 | `danger` | <el-tag type="danger">已拒绝</el-tag> |
| 禁用/归档/取消 | `info` | <el-tag type="info">已归档</el-tag> |
| 进行中/草稿 | `primary` | <el-tag type="primary">进行中</el-tag> |

**尺寸**
- `large`: 高度 32px
- `default`: 高度 24px
- `small`: 高度 20px

### 5.5 卡片 (Card)

**标准卡片**
```vue
<el-card shadow="hover">
  <template #header>
    <div class="card-header">
      <span>卡片标题</span>
      <el-button type="text">操作</el-button>
    </div>
  </template>
  <div>卡片内容</div>
</el-card>
```

**统计卡片**
```vue
<el-card shadow="hover" class="stat-card">
  <div class="stat-value">128</div>
  <div class="stat-label">项目总数</div>
  <div class="stat-trend">
    <el-icon><ArrowUp /></el-icon>
    <span>12%</span>
  </div>
</el-card>
```

**阴影层级**
- `never`: 无阴影 - 嵌套内容区
- `hover`: 悬停阴影 - 交互卡片
- `always`: 固定阴影 - 强调区域

### 5.6 对话框 (Dialog)

**标准尺寸**
```vue
<!-- 小对话框：表单 3-5 项 -->
<el-dialog title="新增部门" width="500px">

<!-- 中对话框：表单 6-10 项 -->
<el-dialog title="编辑项目" width="700px">

<!-- 大对话框：复杂表单或嵌套列表 -->
<el-dialog title="项目详情" width="900px">

<!-- 全屏对话框：复杂业务页面 -->
<el-dialog title="文档预览" fullscreen>
```

**对话框结构**
```vue
<el-dialog v-model="dialogVisible" title="标题" width="600px">
  <!-- 内容区 -->
  <el-form :model="form">
    ...
  </el-form>
  
  <!-- 底部按钮 -->
  <template #footer>
    <el-button @click="dialogVisible = false">取消</el-button>
    <el-button type="primary" @click="handleSubmit">确定</el-button>
  </template>
</el-dialog>
```

### 5.7 抽屉 (Drawer)

**使用场景**
- 查看详情（只读内容）
- 筛选面板（高级搜索）
- 操作日志（时间线展示）

```vue
<el-drawer
  v-model="drawerVisible"
  title="项目详情"
  size="600px"
  direction="rtl"
>
  <div class="drawer-content">
    ...
  </div>
</el-drawer>
```

---

## 6. 布局模式

### 6.1 列表页布局

**标准结构**
```
┌─────────────────────────────────────────┐
│ 页面标题                [新增] [导出]    │ ← 页面头部
├─────────────────────────────────────────┤
│ 🔍 搜索框  [高级筛选]  [刷新]           │ ← 工具栏
├─────────────────────────────────────────┤
│ □ 全选  [批量删除]                      │ ← 批量操作
├─────────────────────────────────────────┤
│                                         │
│           表格数据区域                   │ ← 数据表格
│                                         │
├─────────────────────────────────────────┤
│ 共 X 条  [10/页] [上一页] [下一页]      │ ← 分页器
└─────────────────────────────────────────┘
```

**代码示例**
```vue
<template>
  <div class="page-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2>项目管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">新增项目</el-button>
        <el-button @click="handleExport">导出</el-button>
      </div>
    </div>
    
    <!-- 工具栏 -->
    <div class="toolbar">
      <el-input v-model="searchText" placeholder="搜索项目名称" clearable style="width: 300px;" />
      <el-button @click="showAdvancedFilter">高级筛选</el-button>
      <el-button :icon="RefreshIcon" @click="fetchData">刷新</el-button>
    </div>
    
    <!-- 批量操作 -->
    <div v-if="selectedRows.length > 0" class="batch-actions">
      <span>已选择 {{ selectedRows.length }} 项</span>
      <el-button type="danger" @click="handleBatchDelete">批量删除</el-button>
    </div>
    
    <!-- 表格 -->
    <el-table :data="tableData" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      ...
    </el-table>
    
    <!-- 分页 -->
    <el-pagination ... />
  </div>
</template>
```

### 6.2 详情页布局

**标准结构**
```
┌─────────────────────────────────────────┐
│ ← 返回  项目详情            [编辑]       │ ← 页面头部
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ 基本信息                             │ │ ← 信息卡片
│ │ 项目名称：XXX                        │ │
│ │ 创建时间：2026-06-21                 │ │
│ └─────────────────────────────────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ 项目成员                             │ │ ← 关联数据
│ │ [表格或列表]                         │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### 6.3 工作台布局（项目详情）

**Tab 型工作台**
```
┌─────────────────────────────────────────┐
│ ← 返回  项目名称  [正常]  [只读]         │ ← 项目摘要
├─────────────────────────────────────────┤
│ 📊 统计卡片区域                          │ ← 关键指标
│ [编号] [阶段] [截止] [完成率] [风险]    │
├─────────────────────────────────────────┤
│ 概览 | 基本信息 | 成员 | 清单 | ...     │ ← Tab 导航
├─────────────────────────────────────────┤
│                                         │
│           Tab 内容区域                   │ ← 当前 Tab 内容
│                                         │
└─────────────────────────────────────────┘
```

**代码示例**
```vue
<template>
  <div class="workbench-container">
    <!-- 顶部摘要 -->
    <div class="workbench-summary">
      <div class="summary-header">
        <el-button :icon="ArrowLeftIcon" @click="goBack">返回</el-button>
        <h2>{{ project.name }}</h2>
        <el-tag :type="getStatusType(project.status)">{{ project.status }}</el-tag>
        <el-tag v-if="isReadOnly" type="info">只读</el-tag>
      </div>
      
      <!-- 统计卡片 -->
      <div class="stat-cards">
        <el-card class="stat-card">
          <div class="stat-label">项目编号</div>
          <div class="stat-value">{{ project.code }}</div>
        </el-card>
        <el-card class="stat-card">
          <div class="stat-label">完成率</div>
          <div class="stat-value">{{ project.completionRate }}%</div>
        </el-card>
        ...
      </div>
    </div>
    
    <!-- Tab 工作区 -->
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="概览" name="overview">
        <OverviewContent />
      </el-tab-pane>
      <el-tab-pane label="基本信息" name="info">
        <InfoContent />
      </el-tab-pane>
      ...
    </el-tabs>
  </div>
</template>
```

### 6.4 左右分栏布局（文档管理）

**结构**
```
┌────────┬──────────────────────────────┐
│        │ 工具栏：[上传] [搜索] [视图]  │
│ 文件夹  ├──────────────────────────────┤
│ 树形   │                              │
│ 导航   │      文档列表/网格            │
│        │                              │
│        ├──────────────────────────────┤
│        │ 分页器                        │
└────────┴──────────────────────────────┘
```

**代码示例**
```vue
<template>
  <div class="document-page">
    <el-container>
      <!-- 左侧文件夹树 -->
      <el-aside width="260px" class="folder-aside">
        <el-tree :data="folderTree" ... />
      </el-aside>
      
      <!-- 右侧文档列表 -->
      <el-main class="document-main">
        <div class="toolbar">
          <el-button type="primary" @click="handleUpload">上传文档</el-button>
          <el-input v-model="searchText" placeholder="搜索文档" />
          <el-radio-group v-model="viewMode">
            <el-radio-button label="list">列表</el-radio-button>
            <el-radio-button label="grid">网格</el-radio-button>
          </el-radio-group>
        </div>
        
        <DocumentList v-if="viewMode === 'list'" :data="documents" />
        <DocumentGrid v-else :data="documents" />
        
        <el-pagination ... />
      </el-main>
    </el-container>
  </div>
</template>
```

---

## 7. 交互规范

### 7.1 加载状态 (Loading)

**全局加载**
```javascript
import { ElLoading } from 'element-plus'

// 显示全局 loading
const loading = ElLoading.service({
  lock: true,
  text: '加载中...',
  background: 'rgba(0, 0, 0, 0.7)'
})

// 关闭 loading
loading.close()
```

**表格加载**
```vue
<el-table v-loading="loading" element-loading-text="数据加载中...">
  ...
</el-table>
```

**按钮加载**
```vue
<el-button :loading="submitting" @click="handleSubmit">
  提交
</el-button>
```

### 7.2 空状态 (Empty)

**表格空状态**
```vue
<el-table :data="tableData">
  <template #empty>
    <el-empty description="暂无数据">
      <el-button type="primary" @click="handleAdd">新增数据</el-button>
    </el-empty>
  </template>
</el-table>
```

**搜索无结果**
```vue
<el-empty 
  image="https://element-plus.org/images/empty.svg"
  description="未找到匹配的结果，请尝试其他关键词"
>
  <el-button @click="clearSearch">清空搜索</el-button>
</el-empty>
```

**无权限访问**
```vue
<el-empty 
  :image-size="120"
  description="您没有权限访问此页面"
>
  <el-button @click="goBack">返回上一页</el-button>
</el-empty>
```

### 7.3 错误处理

**表单校验错误**
```javascript
// 提交前统一校验
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    // 提交逻辑
  } catch (error) {
    ElMessage.error('请检查表单填写是否正确')
  }
}
```

**接口请求错误**
```javascript
// request.ts 统一处理
// 4011001: 认证失败 → 清除 token，跳转登录
// 4031001/4032001: 权限不足 → 跳转 403
// 其他错误 → ElMessage.error(message)
```

**操作确认**
```javascript
// 危险操作二次确认
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除项目"${row.name}"吗？删除后无法恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )
    // 执行删除
  } catch {
    // 用户取消
  }
}
```

### 7.4 权限提示

**按钮级权限控制**
```vue
<template>
  <el-button 
    v-if="hasPermission('project:create')"
    type="primary"
    @click="handleAdd"
  >
    新增项目
  </el-button>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const hasPermission = (code) => {
  return authStore.isSuperAdmin || authStore.roleCodes.includes('SUPER_ADMIN')
}
</script>
```

**区域级权限提示**
```vue
<el-alert
  v-if="!canEdit"
  title="权限提示"
  type="warning"
  description="您没有编辑权限，请联系管理员"
  :closable="false"
  show-icon
  style="margin-bottom: 16px;"
/>
```

**已归档只读提示**
```vue
<el-alert
  v-if="isArchived"
  title="已归档"
  type="info"
  description="该项目已归档，无法进行编辑操作"
  :closable="false"
  show-icon
/>
```

### 7.5 操作反馈

**成功提示**
```javascript
ElMessage.success('操作成功')
```

**警告提示**
```javascript
ElMessage.warning('请先选择要操作的数据')
```

**错误提示**
```javascript
ElMessage.error('操作失败，请稍后重试')
```

**信息提示**
```javascript
ElMessage.info('数据已是最新')
```

**通知**
```javascript
ElNotification({
  title: '审批通知',
  message: '您有 3 条待处理的审批任务',
  type: 'warning',
  duration: 5000
})
```

---

## 8. 图标使用规范

### 8.1 图标库

**主要使用 Element Plus Icons**
```bash
pnpm add @element-plus/icons-vue
```

**常用图标**
```vue
import {
  Plus, Edit, Delete, View, 
  Search, Refresh, Download, Upload,
  ArrowLeft, ArrowRight, Close,
  Check, Warning, InfoFilled,
  Document, Folder, User, Setting
} from '@element-plus/icons-vue'
```

### 8.2 图标使用原则

1. **不使用 emoji** - ❌ 🎨 📁 ⚙️，✅ 使用矢量图标
2. **保持风格一致** - 统一使用 outline 风格
3. **尺寸规范** - 常规 16px，大图标 20px
4. **颜色继承** - 图标颜色跟随文字颜色
5. **语义清晰** - 使用通用图标，避免歧义

**正确示例**
```vue
<el-button :icon="Plus">新增</el-button>
<el-button :icon="Edit">编辑</el-button>
<el-button :icon="Delete">删除</el-button>
```

**错误示例**
```vue
<!-- ❌ 使用 emoji -->
<el-button>🎨 新增</el-button>

<!-- ❌ 自定义 PNG 图标 -->
<img src="@/assets/icons/add.png" />
```

---

## 9. 响应式设计

### 9.1 断点系统

虽然项目主要面向桌面端，但需要考虑不同屏幕尺寸：

```css
/* Element Plus 断点 */
--el-sm: 768px;   /* 小屏幕 */
--el-md: 992px;   /* 中屏幕 */
--el-lg: 1200px;  /* 大屏幕 */
--el-xl: 1920px;  /* 超大屏幕 */
```

### 9.2 布局适配

**表格横向滚动**
```vue
<el-table :data="tableData" style="width: 100%">
  <!-- 固定左侧列 -->
  <el-table-column type="selection" width="55" fixed="left" />
  
  <!-- 固定右侧操作列 -->
  <el-table-column label="操作" width="200" fixed="right">
    ...
  </el-table-column>
</el-table>
```

**响应式卡片网格**
```vue
<el-row :gutter="16">
  <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="item in items" :key="item.id">
    <el-card>{{ item.name }}</el-card>
  </el-col>
</el-row>
```

---

## 10. 性能优化

### 10.1 长列表虚拟滚动

对于超过 100 条的列表，考虑使用虚拟滚动：
```vue
<el-table-v2 
  :columns="columns"
  :data="tableData"
  :width="800"
  :height="600"
  fixed
/>
```

### 10.2 图片懒加载

```vue
<el-image 
  :src="imageUrl" 
  lazy
  :preview-src-list="[imageUrl]"
/>
```

### 10.3 防抖节流

```javascript
import { debounce } from '@/utils/debounce'

// 搜索输入防抖 300ms
const handleSearch = debounce((value) => {
  // 执行搜索
}, 300)
```

---

## 11. 可访问性 (Accessibility)

### 11.1 键盘导航

- 表单支持 Tab 键切换
- 对话框支持 Esc 键关闭
- 列表支持方向键导航

### 11.2 语义化标签

```vue
<!-- ✅ 正确 -->
<button @click="handleClick">操作</button>

<!-- ❌ 错误 -->
<div @click="handleClick">操作</div>
```

### 11.3 对比度

- 正文文字与背景对比度 ≥ 4.5:1
- 大字体（18px+）与背景对比度 ≥ 3:1
- 状态色与背景对比度符合 WCAG AA 标准

---

## 12. 开发检查清单

在提交代码前，请检查：

### UI 层面
- [ ] 配色符合设计系统规范
- [ ] 间距使用 4 的倍数
- [ ] 按钮类型使用合理（一个页面只有 1 个 Primary）
- [ ] 状态标签颜色正确
- [ ] 图标使用矢量图标，不使用 emoji
- [ ] 表格有合适的高度和滚动
- [ ] 分页器配置完整

### 交互层面
- [ ] 加载状态处理完整
- [ ] 空状态有友好提示
- [ ] 错误信息清晰
- [ ] 危险操作有二次确认
- [ ] 权限控制到位
- [ ] 操作有明确反馈

### 代码层面
- [ ] 组件使用 Element Plus
- [ ] 类型定义完整
- [ ] API 调用有错误处理
- [ ] 没有 console.log 残留
- [ ] 代码格式化正确

### 功能层面
- [ ] 列表页有搜索、筛选、分页
- [ ] 表单有校验
- [ ] 详情页信息完整
- [ ] 权限判断正确
- [ ] 路由配置正确

---

## 13. 常见问题 FAQ

### Q1: 什么时候使用对话框，什么时候使用抽屉？
**A:** 
- **对话框 (Dialog)**: 表单操作（新增、编辑）、确认操作
- **抽屉 (Drawer)**: 查看详情（只读）、高级筛选、操作日志

### Q2: 表格操作列应该放几个按钮？
**A:** 建议不超过 3-4 个，超过则使用下拉菜单：
```vue
<el-dropdown>
  <el-button type="text">更多<el-icon><ArrowDown /></el-icon></el-button>
  <template #dropdown>
    <el-dropdown-menu>
      <el-dropdown-item>移动</el-dropdown-item>
      <el-dropdown-item>复制</el-dropdown-item>
    </el-dropdown-menu>
  </template>
</el-dropdown>
```

### Q3: 如何处理长文本溢出？
**A:** 
- 表格单元格：使用 `show-overflow-tooltip`
- 卡片标题：使用 CSS `text-overflow: ellipsis`
- 详情页：允许换行显示

### Q4: 按钮禁用和只读的区别？
**A:**
- **禁用 (disabled)**: 当前条件不满足，临时不可操作
- **只读 (readonly)**: 用户权限不足或数据已归档，永久不可操作

### Q5: 如何显示加载进度？
**A:**
- 全局操作：使用 `ElLoading.service()`
- 局部加载：使用 `v-loading` 指令
- 文件上传：使用进度条 `<el-progress>`

---

## 14. 参考资源

- [Element Plus 官方文档](https://element-plus.org/)
- [Element Plus Icons](https://element-plus.org/zh-CN/component/icon.html)
- [Vue 3 官方文档](https://cn.vuejs.org/)
- [WCAG 2.1 可访问性指南](https://www.w3.org/WAI/WCAG21/quickref/)

---

**文档维护**: Claude Opus 4.6  
**最后更新**: 2026-06-21
