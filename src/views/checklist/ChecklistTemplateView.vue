<template>
  <div class="template-page">
    <el-card shadow="never" class="template-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Memo /></el-icon>
            <span>清单模板</span>
          </div>
          <div class="page-actions">
            <el-select
              v-model="query.projectType"
              clearable
              filterable
              placeholder="选择项目类型"
              class="query-select"
              @change="fetchTemplates"
            >
              <el-option
                v-for="type in projectTypes"
                :key="type"
                :label="type"
                :value="type"
              />
            </el-select>
            <el-button :icon="Search" :loading="loading" class="query-btn" @click="fetchTemplates">查询</el-button>
            <el-button type="primary" :icon="Plus" class="create-btn" @click="openTemplate()">新建模板</el-button>
          </div>
        </div>
        <div v-if="selectedRows.length > 0" class="batch-toolbar">
          <span class="batch-info">已选择 {{ selectedRows.length }} 项</span>
          <el-button size="small" :icon="Check" @click="batchEnable">批量启用</el-button>
          <el-button size="small" :icon="Close" @click="batchDisable">批量停用</el-button>
          <el-button size="small" type="danger" :icon="Delete" @click="batchDelete">批量删除</el-button>
        </div>
      </template>

      <el-table
        :data="templates"
        v-loading="loading"
        class="template-table"
        @selection-change="handleSelectionChange"
        @sort-change="handleSortChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="templateName" label="模板名称" min-width="220" sortable="custom" />
        <el-table-column prop="projectType" label="项目类型" min-width="140" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <span class="status-badge" :class="row.enabled ? 'status-enabled' : 'status-disabled'">
              <span class="status-dot"></span>
              {{ row.enabled ? '启用' : '停用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="170" sortable="custom" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" class="action-link" :icon="View" @click="openItems(row)">清单项</el-button>
            <el-button link type="primary" class="action-link" :icon="Edit" @click="openTemplate(row)">编辑</el-button>
            <el-button link type="danger" class="action-link" :icon="Delete" @click="deleteTemplate(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-pagination">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchTemplates"
          @size-change="fetchTemplates"
        />
      </div>
    </el-card>

    <el-dialog v-model="templateDialog.visible" :title="templateDialog.id ? '编辑模板' : '新建模板'" width="520px">
      <el-form :model="templateForm" label-position="top">
        <el-form-item label="模板名称" required>
          <el-input v-model="templateForm.templateName" />
        </el-form-item>
        <el-form-item label="项目类型">
          <el-input v-model="templateForm.projectType" placeholder="如 PUBLIC_BID" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="templateForm.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="templateDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="templateDialog.loading" @click="submitTemplate">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="itemDrawer.visible" :title="`模板项 - ${itemDrawer.templateName}`" size="720px" class="item-drawer">
      <div class="item-toolbar">
        <el-button type="primary" :icon="Plus" @click="openItem()">新增清单项</el-button>
        <el-button :icon="Refresh" @click="fetchTemplateDetail">刷新</el-button>
      </div>
      <el-table ref="itemTableRef" :data="items" v-loading="itemDrawer.loading" class="item-table" row-key="id">
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="itemName" label="名称" min-width="180" />
        <el-table-column prop="businessCategory" label="业务分类" min-width="120" />
        <el-table-column label="必需" width="80">
          <template #default="{ row }">
            <span class="status-badge" :class="row.required ? 'status-required' : 'status-optional'">
              {{ row.required ? '是' : '否' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" class="action-link" @click="openItem(row)">编辑</el-button>
            <el-button link type="danger" class="action-link" @click="deleteItem(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-drawer>

    <el-dialog v-model="itemDialog.visible" :title="itemDialog.id ? '编辑清单项' : '新增清单项'" width="620px">
      <el-form :model="itemForm" label-position="top">
        <el-form-item label="清单项名称" required>
          <el-input v-model="itemForm.itemName" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="itemForm.description" type="textarea" :rows="2" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="业务分类">
              <el-input v-model="itemForm.businessCategory" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标书结构分类">
              <el-input v-model="itemForm.tenderStructureCategory" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="敏感等级">
              <el-input v-model="itemForm.suggestedSensitiveLevel" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="允许来源">
              <el-input v-model="itemForm.allowedSource" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="允许文件类型">
          <el-input v-model="itemForm.allowedFileTypes" placeholder="如 pdf,docx" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="最小数量">
              <el-input-number v-model="itemForm.minCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最大数量">
              <el-input-number v-model="itemForm.maxCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排序">
              <el-input-number v-model="itemForm.sortOrder" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="是否必需">
          <el-switch v-model="itemForm.required" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="itemDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="itemDialog.loading" @click="submitItem">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check, Close, Delete, Edit, Memo, Plus, Refresh, Search, View } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
import {
  createChecklistTemplateApi,
  createChecklistTemplateItemApi,
  deleteChecklistTemplateApi,
  deleteChecklistTemplateItemApi,
  getChecklistTemplateDetailApi,
  getChecklistTemplatesApi,
  updateChecklistTemplateApi,
  updateChecklistTemplateItemApi
} from '@/api/checklistTemplate'
import type {
  ChecklistTemplate,
  ChecklistTemplateItem,
  ChecklistTemplateItemReq,
  ChecklistTemplateQuery,
  ChecklistTemplateReq
} from '@/types/checklist'

const loading = ref(false)
const templates = ref<ChecklistTemplate[]>([])
const total = ref(0)
const items = ref<ChecklistTemplateItem[]>([])
const selectedRows = ref<ChecklistTemplate[]>([])
const itemTableRef = ref()

const query = reactive<ChecklistTemplateQuery>({
  projectType: '',
  page: 1,
  size: 20
})

const sortConfig = reactive({
  prop: '',
  order: ''
})

const projectTypes = computed(() => {
  const types = templates.value.map(t => t.projectType).filter(Boolean)
  return [...new Set(types)]
})

const templateDialog = reactive({
  visible: false,
  loading: false,
  id: ''
})

const itemDrawer = reactive({
  visible: false,
  loading: false,
  templateId: '',
  templateName: ''
})

const itemDialog = reactive({
  visible: false,
  loading: false,
  id: ''
})

const templateForm = reactive<ChecklistTemplateReq>({
  templateName: '',
  projectType: '',
  enabled: true
})

const itemForm = reactive<ChecklistTemplateItemReq>({
  itemName: '',
  description: '',
  required: true,
  businessCategory: '',
  tenderStructureCategory: '',
  suggestedSensitiveLevel: '',
  allowedSource: '',
  allowedFileTypes: '',
  minCount: 1,
  maxCount: 1,
  sortOrder: 1
})

const compact = <T extends Record<string, unknown>>(data: T): Partial<T> => {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== '' && value !== undefined && value !== null)) as Partial<T>
}

const fetchTemplates = async () => {
  loading.value = true
  try {
    const params: any = { ...compact(query) }
    if (sortConfig.prop) {
      params.sortBy = sortConfig.prop
      params.sortOrder = sortConfig.order === 'ascending' ? 'asc' : 'desc'
    }
    const result = await getChecklistTemplatesApi(params)
    templates.value = result.list || result.records || []
    total.value = Number(result.total || 0)
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSelectionChange = (rows: ChecklistTemplate[]) => {
  selectedRows.value = rows
}

const handleSortChange = ({ prop, order }: { prop: string; order: string }) => {
  sortConfig.prop = prop
  sortConfig.order = order
  fetchTemplates()
}

const batchEnable = async () => {
  if (selectedRows.value.length === 0) return
  try {
    await Promise.all(
      selectedRows.value.map(row =>
        updateChecklistTemplateApi(row.id, { ...row, enabled: true })
      )
    )
    ElMessage.success('批量启用成功')
    fetchTemplates()
  } catch (error) {
    console.error(error)
  }
}

const batchDisable = async () => {
  if (selectedRows.value.length === 0) return
  try {
    await Promise.all(
      selectedRows.value.map(row =>
        updateChecklistTemplateApi(row.id, { ...row, enabled: false })
      )
    )
    ElMessage.success('批量停用成功')
    fetchTemplates()
  } catch (error) {
    console.error(error)
  }
}

const batchDelete = async () => {
  if (selectedRows.value.length === 0) return
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${selectedRows.value.length} 个模板吗？`,
      '批量删除确认',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await Promise.all(selectedRows.value.map(row => deleteChecklistTemplateApi(row.id)))
    ElMessage.success('批量删除成功')
    fetchTemplates()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const openTemplate = (row?: ChecklistTemplate) => {
  templateDialog.id = row?.id || ''
  templateForm.templateName = row?.templateName || ''
  templateForm.projectType = row?.projectType || ''
  templateForm.enabled = row?.enabled ?? true
  templateDialog.visible = true
}

const submitTemplate = async () => {
  if (!templateForm.templateName.trim()) {
    ElMessage.warning('请输入模板名称')
    return
  }
  templateDialog.loading = true
  try {
    if (templateDialog.id) {
      await updateChecklistTemplateApi(templateDialog.id, compact(templateForm) as ChecklistTemplateReq)
    } else {
      await createChecklistTemplateApi(compact(templateForm) as ChecklistTemplateReq)
    }
    ElMessage.success('模板已保存')
    templateDialog.visible = false
    fetchTemplates()
  } catch (error) {
    console.error(error)
  } finally {
    templateDialog.loading = false
  }
}

const deleteTemplate = async (row: ChecklistTemplate) => {
  try {
    await ElMessageBox.confirm(`确定删除模板 "${row.templateName}" 吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteChecklistTemplateApi(row.id)
    ElMessage.success('模板已删除')
    fetchTemplates()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const openItems = async (row: ChecklistTemplate) => {
  itemDrawer.templateId = row.id
  itemDrawer.templateName = row.templateName
  itemDrawer.visible = true
  await fetchTemplateDetail()
}

const fetchTemplateDetail = async () => {
  if (!itemDrawer.templateId) return
  itemDrawer.loading = true
  try {
    const detail = await getChecklistTemplateDetailApi(itemDrawer.templateId)
    items.value = detail.items || []
    await nextTick()
    initSortable()
  } catch (error) {
    console.error(error)
  } finally {
    itemDrawer.loading = false
  }
}

const initSortable = () => {
  const tableEl = itemTableRef.value?.$el.querySelector('.el-table__body-wrapper tbody')
  if (!tableEl) return

  Sortable.create(tableEl, {
    animation: 200,
    handle: '.el-table__row',
    ghostClass: 'sortable-ghost',
    onEnd: async (evt: any) => {
      if (evt.oldIndex === undefined || evt.newIndex === undefined) return
      const movedItem = items.value.splice(evt.oldIndex, 1)[0]
      items.value.splice(evt.newIndex, 0, movedItem)

      items.value.forEach((item, index) => {
        item.sortOrder = index + 1
      })

      try {
        await Promise.all(
          items.value.map(item =>
            updateChecklistTemplateItemApi(itemDrawer.templateId, item.id, {
              ...item,
              sortOrder: item.sortOrder
            })
          )
        )
        ElMessage.success('排序已保存')
      } catch (error) {
        console.error(error)
        fetchTemplateDetail()
      }
    }
  })
}

const resetItemForm = () => {
  itemForm.itemName = ''
  itemForm.description = ''
  itemForm.required = true
  itemForm.businessCategory = ''
  itemForm.tenderStructureCategory = ''
  itemForm.suggestedSensitiveLevel = ''
  itemForm.allowedSource = ''
  itemForm.allowedFileTypes = ''
  itemForm.minCount = 1
  itemForm.maxCount = 1
  itemForm.sortOrder = 1
}

const openItem = (row?: ChecklistTemplateItem) => {
  resetItemForm()
  itemDialog.id = row?.id || ''
  if (row) Object.assign(itemForm, row)
  itemDialog.visible = true
}

const submitItem = async () => {
  if (!itemDrawer.templateId || !itemForm.itemName.trim()) {
    ElMessage.warning('请输入清单项名称')
    return
  }
  itemDialog.loading = true
  try {
    if (itemDialog.id) {
      await updateChecklistTemplateItemApi(itemDrawer.templateId, itemDialog.id, compact(itemForm) as ChecklistTemplateItemReq)
    } else {
      await createChecklistTemplateItemApi(itemDrawer.templateId, compact(itemForm) as ChecklistTemplateItemReq)
    }
    ElMessage.success('清单项已保存')
    itemDialog.visible = false
    fetchTemplateDetail()
  } catch (error) {
    console.error(error)
  } finally {
    itemDialog.loading = false
  }
}

const deleteItem = async (row: ChecklistTemplateItem) => {
  try {
    await ElMessageBox.confirm(`确定删除清单项 "${row.itemName}" 吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteChecklistTemplateItemApi(itemDrawer.templateId, row.id)
    ElMessage.success('清单项已删除')
    fetchTemplateDetail()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(fetchTemplates)
</script>

<style scoped>
/* CSS Variables */
:root {
  --color-primary: #5B7C99;
  --color-primary-hover: #4A6A85;
  --color-bg-page: #F7F8FA;
  --color-bg-card: #FFFFFF;
  --color-bg-hover: #F0F4F8;
  --color-text-primary: #1F2937;
  --color-text-secondary: #6B7280;
  --color-success: #10B981;
  --color-danger: #EF4444;
  --color-border: #E5E8EB;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.06);
  --radius-md: 8px;
  --radius-lg: 12px;
  --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
}

.template-page {
  height: calc(100vh - 120px);
  background: var(--color-bg-page);
}

.template-card {
  height: 100%;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-primary);
  font-size: 16px;
  font-weight: 800;
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.query-select {
  width: 280px;
  transition: all var(--transition-base);
}

.query-select:focus-within {
  transform: translateY(-2px);
}

.query-btn,
.create-btn {
  height: 36px;
  border-radius: var(--radius-md);
  padding: 10px 20px;
  transition: all var(--transition-base);
}

.query-btn:hover,
.create-btn:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.query-btn:active,
.create-btn:active {
  transform: translateY(0);
}

.batch-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding: 12px 16px;
  background: #F0F4F8;
  border-radius: var(--radius-md);
}

.batch-info {
  color: var(--color-text-secondary);
  font-size: 14px;
  margin-right: auto;
}


/* Table Styles */
.template-table :deep(.el-table__header-wrapper) {
  background: #F0F4F8;
}

.template-table :deep(.el-table__header th) {
  background: #F0F4F8;
  color: #6B7280;
  font-size: 13px;
  letter-spacing: 0.05em;
  border-bottom: 2px solid var(--color-border);
  padding: 16px 20px;
}

.template-table :deep(.el-table__row) {
  height: 56px;
  transition: all var(--transition-base);
  cursor: pointer;
}

.template-table :deep(.el-table__row:hover) {
  background-color: var(--color-bg-hover) !important;
  transform: scale(1.002);
}

.template-table :deep(.el-table__cell) {
  padding: 18px 20px;
  border-bottom: 1px solid #F0F2F5;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
}

.status-enabled {
  background: #D1FAE5;
  color: #065F46;
}

.status-enabled .status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-success);
}

.status-disabled {
  background: #FEE2E2;
  color: #991B1B;
}

.status-disabled .status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-danger);
}

.status-required {
  background: #FEE2E2;
  color: #991B1B;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-optional {
  background: #E5E8EB;
  color: #6B7280;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.action-link {
  position: relative;
  transition: all var(--transition-base);
}

.action-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 1px;
  background: currentColor;
  transition: width var(--transition-base);
}

.action-link:hover::after {
  width: 100%;
}

.table-pagination {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}

/* Drawer Styles */
.item-drawer :deep(.el-drawer__header) {
  border-bottom: 1px solid var(--color-border);
  padding: 20px;
}

.item-drawer :deep(.el-drawer__body) {
  padding: 20px;
}

.item-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: #f8fafc;
}

.item-table {
  margin-top: 16px;
}

.item-table :deep(.el-table__row) {
  cursor: move;
}

.sortable-ghost {
  opacity: 0.5;
  background: #F0F4F8;
}

/* Dialog Animations */
:deep(.el-dialog) {
  border-radius: var(--radius-lg);
  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.08);
}

:deep(.el-overlay) {
  backdrop-filter: blur(4px);
}

/* Element Plus Theme Override */
:deep(.el-button--primary) {
  --el-button-bg-color: var(--color-primary);
  --el-button-border-color: var(--color-primary);
  --el-button-hover-bg-color: var(--color-primary-hover);
  --el-button-hover-border-color: var(--color-primary-hover);
}

:deep(.el-input__wrapper) {
  transition: all var(--transition-base);
}

:deep(.el-input__wrapper:focus-within) {
  box-shadow: 0 0 0 3px rgba(91, 124, 153, 0.1);
  transform: translateY(-2px);
}

:deep(.el-select__wrapper) {
  transition: all var(--transition-base);
}

:deep(.el-select__wrapper:focus-within) {
  box-shadow: 0 0 0 3px rgba(91, 124, 153, 0.1);
  transform: translateY(-2px);
}

/* Animation Classes */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 300ms cubic-bezier(0, 0, 0.2, 1);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.scale-enter-active {
  animation: scale-in 300ms cubic-bezier(0, 0, 0.2, 1);
}

@keyframes scale-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
