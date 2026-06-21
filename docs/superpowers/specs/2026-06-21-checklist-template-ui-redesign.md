# 清单模板页面 UI/UX 优化设计文档

> **项目**: bid-doc-system  
> **页面**: ChecklistTemplateView.vue  
> **设计日期**: 2026-06-21  
> **设计方案**: 渐进式增强

## 1. 设计目标

将清单模板管理页面打造成现代化、专业的 B 端管理后台界面，注重细节和用户体验：

- **视觉效果丝滑直观**：应用低饱和度中性配色，营造专业舒适的使用体验
- **设计丰富但不花哨**：精细的样式和动效优化，避免过度装饰
- **交互性强**：完整的动效系统，所有交互都有即时反馈

## 2. 设计原则

### 2.1 保持现有架构
- 不改变页面整体结构（卡片 + 表格 + 对话框/抽屉）
- 保持现有功能逻辑和 API 调用
- 所有改动向后兼容

### 2.2 渐进式增强
- 优先优化高频交互（搜索、按钮、表格）
- 适度添加实用功能（排序、拖拽、批量操作）
- 动效不影响性能

### 2.3 一致性
- 所有组件使用统一的配色和圆角
- 所有动效使用统一的缓动函数和时长
- 遵循 8px 网格系统

## 3. 配色系统

### 3.1 CSS 变量定义

```css
/* 主色系统 */
--color-primary: #5B7C99;           /* 主色调：中性灰蓝 */
--color-primary-hover: #4A6A85;     /* 主色悬停 */
--color-primary-active: #3B82F6;    /* 强调色：清爽蓝 */

/* 背景系统 */
--color-bg-page: #F7F8FA;           /* 页面背景 */
--color-bg-card: #FFFFFF;           /* 卡片背景 */
--color-bg-hover: #F0F4F8;          /* 悬停背景 */

/* 文字系统 */
--color-text-primary: #1F2937;      /* 主要文字 */
--color-text-secondary: #6B7280;    /* 次要文字 */
--color-text-tertiary: #9CA3AF;     /* 辅助文字 */

/* 状态色 */
--color-success: #10B981;           /* 成功/启用 */
--color-warning: #F59E0B;           /* 警告 */
--color-danger: #EF4444;            /* 危险/删除 */

/* 边框 */
--color-border: #E5E8EB;
--color-border-light: #F0F2F5;

/* 阴影系统 */
--shadow-sm: 0 1px 2px rgba(0,0,0,0.04);
--shadow-md: 0 4px 6px -1px rgba(0,0,0,0.06);
--shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.08);

/* 圆角系统 */
--radius-sm: 6px;
--radius-md: 8px;
--radius-lg: 12px;

/* 过渡 */
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
--transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
```

### 3.2 Element Plus 主题覆盖

```css
:root {
  --el-color-primary: #5B7C99;
  --el-color-success: #10B981;
  --el-color-warning: #F59E0B;
  --el-color-danger: #EF4444;
  --el-border-radius-base: 8px;
  --el-border-radius-small: 6px;
}
```

## 4. 组件设计

### 4.1 页面卡片
- 圆角：12px
- 阴影：var(--shadow-sm)
- 内边距：20px
- 背景：#FFFFFF

### 4.2 页面标题区
- 图标 + 文字布局
- 图标尺寸：20px
- 标题字号：16px，font-weight: 800
- 颜色：var(--color-text-primary)

### 4.3 操作栏
- 布局：左侧搜索框，右侧按钮组
- 间距：gap: 16px
- 响应式：移动端垂直布局

**搜索框增强**：
- 宽度：280px（从 180px 扩大）
- 高度：36px
- 圆角：8px
- 占位符颜色：#9CA3AF
- 聚焦效果：
  - 边框：2px solid #5B7C99
  - 外发光：0 0 0 3px rgba(91,124,153,0.1)
  - 上浮：transform: translateY(-2px)
  - 过渡：200ms

**按钮增强**：
- 主按钮背景：#5B7C99
- 高度：36px，圆角：8px
- 内边距：10px 20px
- 悬停效果：
  - 背景：#4A6A85
  - 上浮：transform: translateY(-1px)
  - 阴影：var(--shadow-md)
- 点击效果：transform: translateY(0)
- 过渡：200ms

### 4.4 表格设计

**表头**：
- 背景：#F0F4F8
- 文字：13px，字母间距 0.05em
- 颜色：#6B7280
- 底部边框：2px solid #E5E8EB
- 内边距：16px 20px

**表格行**：
- 高度：56px
- 内边距：18px 20px
- 底部边框：1px solid #F0F2F5
- 悬停效果：
  - 背景：#F0F4F8
  - 轻微放大：transform: scale(1.002)
  - 过渡：200ms

**操作链接**：
- 颜色：#5B7C99
- 悬停：颜色加深 #4A6A85 + 下划线展开动画

**状态徽章**：
- 圆角：6px
- 内边距：4px 12px
- 左侧圆点：6x6px，margin-right: 6px
- 启用状态：
  - 背景：#D1FAE5
  - 文字：#065F46
  - 圆点：#10B981
- 禁用状态：
  - 背景：#FEE2E2
  - 文字：#991B1B
  - 圆点：#EF4444

### 4.5 对话框与抽屉

**对话框**：
- 圆角：12px
- 阴影：var(--shadow-lg)
- 入场动画：scale(0.95) + opacity(0) → scale(1) + opacity(1)
- 动画时长：300ms cubic-bezier(0, 0, 0.2, 1)

**抽屉**：
- 入场动画：translateX(100%) → translateX(0)
- 动画时长：300ms cubic-bezier(0.4, 0, 0.2, 1)

## 5. 功能增强

### 5.1 项目类型筛选改进
- 当前：普通输入框
- 改进：下拉选择器（el-select）+ 搜索功能
- 选项：从已有模板中提取唯一的项目类型
- 支持清空选择

### 5.2 表格排序
- 模板名称列：支持点击排序
- 创建时间列：支持点击排序
- 排序图标：使用 Element Plus 内置排序

### 5.3 清单项拖拽排序
- 在抽屉中的清单项表格启用拖拽
- 使用 sortablejs 库实现拖拽
- 拖拽后自动更新 sortOrder 字段
- 视觉反馈：拖拽时半透明 + 阴影

### 5.4 批量操作
- 表格支持多选（el-table-column type="selection"）
- 顶部工具栏显示已选数量
- 批量操作按钮：
  - 批量启用
  - 批量停用
  - 批量删除（带二次确认）

## 6. 动效系统

### 6.1 按钮动效
```css
.custom-button {
  transition: all var(--transition-base);
}
.custom-button:hover {
  background-color: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}
.custom-button:active {
  transform: translateY(0);
}
```

### 6.2 输入框动效
```css
.custom-input:focus-within {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(91, 124, 153, 0.1);
  transform: translateY(-2px);
  transition: all var(--transition-base);
}
```

### 6.3 表格行动效
```css
.el-table__row:hover {
  background-color: var(--color-bg-hover) !important;
  transform: scale(1.002);
  transition: all var(--transition-base);
}
```

### 6.4 链接下划线动画
```css
.custom-link {
  position: relative;
}
.custom-link::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 1px;
  background: currentColor;
  transition: width var(--transition-base);
}
.custom-link:hover::after {
  width: 100%;
}
```

## 7. 技术实现

### 7.1 依赖库
- sortablejs: ^1.15.0（拖拽排序）
- @types/sortablejs: ^1.15.0

### 7.2 文件结构
```
src/views/checklist/ChecklistTemplateView.vue  # 主文件
├── <template>                                  # 模板区
├── <script setup>                              # 逻辑区
│   ├── 数据状态
│   ├── 功能函数
│   └── 增强功能（排序、拖拽、批量）
└── <style scoped>                              # 样式区
    ├── CSS 变量
    ├── 组件样式
    └── 动效定义
```

### 7.3 关键实现点
1. **项目类型选择器**：从 templates 数组中提取唯一值作为选项
2. **表格排序**：el-table 的 sortable 属性 + 自定义排序方法
3. **拖拽排序**：Sortable.create() + 更新数据 + 调用 API
4. **批量操作**：selection-change 事件 + 批量 API 调用

## 8. 实现优先级

### P0（核心优化）
- [ ] 应用新配色方案
- [ ] 搜索框扩大 + 聚焦动效
- [ ] 按钮悬停 + 点击动效
- [ ] 表格行悬停动效
- [ ] 状态徽章样式优化

### P1（功能增强）
- [ ] 项目类型改为下拉选择
- [ ] 表格列排序
- [ ] 对话框/抽屉入场动画

### P2（高级功能）
- [ ] 清单项拖拽排序
- [ ] 批量操作（多选 + 批量按钮）
- [ ] 链接下划线动画

## 9. 验证方式

### 9.1 视觉验证
- [ ] 配色符合规范（#5B7C99、#F7F8FA）
- [ ] 圆角统一（6px/8px/12px）
- [ ] 间距符合 8px 网格

### 9.2 交互验证
- [ ] 按钮悬停有上浮 + 阴影
- [ ] 输入框聚焦有边框高亮 + 外发光
- [ ] 表格行悬停有背景变化 + 轻微放大
- [ ] 对话框入场有缩放 + 渐显动画

### 9.3 功能验证
- [ ] 项目类型下拉正常工作
- [ ] 表格排序正常工作
- [ ] 拖拽排序保存成功
- [ ] 批量操作正常工作

## 10. 后续优化空间

- 响应式适配（平板、移动端）
- 空状态优化（120px 图标 + 引导文案）
- 加载状态优化（骨架屏）
- 快捷键支持（Ctrl+F 聚焦搜索框）
