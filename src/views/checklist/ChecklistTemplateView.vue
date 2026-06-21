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
            <el-input v-model="query.projectType" clearable placeholder="项目类型" class="query-input" @keyup.enter="fetchTemplates" />
            <el-button :icon="Search" :loading="loading" @click="fetchTemplates">查询</el-button>
            <el-button type="primary" :icon="Plus" @click="openTemplate()">新建模板</el-button>
          </div>
        </div>
      </template>

      <el-table :data="templates" v-loading="loading" border stripe>
        <el-table-column prop="templateName" label="模板名称" min-width="220" />
        <el-table-column prop="projectType" label="项目类型" min-width="140" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'" effect="plain">{{ row.enabled ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="openItems(row)">清单项</el-button>
            <el-button link type="primary" :icon="Edit" @click="openTemplate(row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="deleteTemplate(row)">删除</el-button>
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

    <el-drawer v-model="itemDrawer.visible" :title="`模板项 - ${itemDrawer.templateName}`" size="720px">
      <div class="item-toolbar">
        <el-button type="primary" :icon="Plus" @click="openItem()">新增清单项</el-button>
        <el-button :icon="Refresh" @click="fetchTemplateDetail">刷新</el-button>
      </div>
      <el-table :data="items" v-loading="itemDrawer.loading" border stripe>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="itemName" label="名称" min-width="180" />
        <el-table-column prop="businessCategory" label="业务分类" min-width="120" />
        <el-table-column label="必需" width="80">
          <template #default="{ row }">
            <el-tag :type="row.required ? 'danger' : 'info'" effect="plain">{{ row.required ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openItem(row)">编辑</el-button>
            <el-button link type="danger" @click="deleteItem(row)">删除</el-button>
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
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Edit, Memo, Plus, Refresh, Search, View } from '@element-plus/icons-vue'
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

const query = reactive<ChecklistTemplateQuery>({
  projectType: '',
  page: 1,
  size: 20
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
    const result = await getChecklistTemplatesApi(compact(query))
    templates.value = result.records
    total.value = result.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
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
  } catch (error) {
    console.error(error)
  } finally {
    itemDrawer.loading = false
  }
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
.template-page {
  height: calc(100vh - 120px);
}

.template-card {
  height: 100%;
  border-radius: 8px;
}

.page-header,
.page-title,
.page-actions,
.item-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-header {
  justify-content: space-between;
  flex-wrap: wrap;
}

.page-title {
  color: var(--bd-color-ink);
  font-size: 16px;
  font-weight: 800;
}

.page-actions {
  flex-wrap: wrap;
  justify-content: flex-end;
}

.query-input {
  width: 180px;
}

.table-pagination {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}

.item-toolbar {
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 8px;
  background: #f8fafc;
}
</style>
