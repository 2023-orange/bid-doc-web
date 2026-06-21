<template>
  <div class="workflow-page">
    <el-card shadow="never" class="workflow-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Connection /></el-icon>
            <span>审批流程定义</span>
          </div>
          <div class="page-actions">
            <el-input v-model="query.scenario" clearable placeholder="场景" class="query-input" @keyup.enter="fetchDefinitions" />
            <el-input v-model="query.bizType" clearable placeholder="业务类型" class="query-input" @keyup.enter="fetchDefinitions" />
            <el-select v-model="enabledFilter" clearable placeholder="状态" class="query-select">
              <el-option label="启用" value="true" />
              <el-option label="停用" value="false" />
            </el-select>
            <el-button :icon="Search" :loading="loading" @click="fetchDefinitions">查询</el-button>
            <el-button type="primary" :icon="Plus" @click="openDefinition()">新建流程</el-button>
          </div>
        </div>
      </template>

      <el-table :data="definitions" v-loading="loading" border stripe>
        <el-table-column prop="name" label="流程名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="scenario" label="场景" min-width="150">
          <template #default="{ row }">{{ getMappedValue(row.scenario, scenarioMap) }}</template>
        </el-table-column>
        <el-table-column prop="bizModule" label="业务模块" min-width="120">
          <template #default="{ row }">{{ getMappedValue(row.bizModule, bizModuleMap) }}</template>
        </el-table-column>
        <el-table-column prop="bizType" label="业务类型" min-width="120" />
        <el-table-column prop="deptId" label="部门 ID" min-width="150" show-overflow-tooltip />
        <el-table-column prop="businessCategory" label="业务分类" min-width="130">
          <template #default="{ row }">{{ getMappedValue(row.businessCategory, bizCategoryMap) }}</template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="90" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'" effect="plain">
              {{ row.enabled ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" min-width="170">
          <template #default="{ row }">{{ formatDate(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="330" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="openNodes(row)">节点</el-button>
            <el-button link type="primary" :icon="Edit" @click="openDefinition(row)">编辑</el-button>
            <el-button
              link
              :type="row.enabled ? 'warning' : 'success'"
              :icon="SwitchButton"
              @click="toggleDefinition(row)"
            >
              {{ row.enabled ? '停用' : '启用' }}
            </el-button>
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
          @current-change="fetchDefinitions"
          @size-change="fetchDefinitions"
        />
      </div>
    </el-card>

    <el-dialog v-model="definitionDialog.visible" v-draggable :title="definitionDialog.id ? '编辑流程定义' : '新建流程定义'" width="680px">
      <el-form :model="definitionForm" label-position="top">
        <el-form-item label="流程名称" required>
          <el-input v-model="definitionForm.name" placeholder="如 技术方案审批流程" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="场景" required>
              <el-select v-model="definitionForm.scenario" placeholder="请选择场景" style="width: 100%">
                <el-option v-for="item in scenarioOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务模块" required>
              <el-select v-model="definitionForm.bizModule" placeholder="请选择业务模块" style="width: 100%">
                <el-option v-for="item in bizModuleOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="业务类型">
              <el-input v-model="definitionForm.bizType" placeholder="如 DOCUMENT" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门 ID">
              <el-input v-model="definitionForm.deptId" placeholder="可选" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="业务分类">
          <el-select v-model="definitionForm.businessCategory" placeholder="请选择业务分类" clearable style="width: 100%">
            <el-option v-for="item in bizCategoryOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="definitionDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="definitionDialog.loading" @click="submitDefinition">保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="nodeDrawer.visible" :title="`流程节点 - ${nodeDrawer.definitionName}`" size="860px">
      <div class="node-toolbar">
        <el-button type="primary" :icon="Plus" @click="openNode()">新增节点</el-button>
        <el-button :icon="Refresh" :loading="nodeDrawer.loading" @click="fetchDefinitionDetail">刷新</el-button>
      </div>
      <el-table :data="nodes" v-loading="nodeDrawer.loading" border stripe>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="nodeCode" label="节点编码" min-width="150" />
        <el-table-column prop="nodeName" label="节点名称" min-width="150" />
        <el-table-column prop="nodeType" label="类型" min-width="110" />
        <el-table-column prop="approveMode" label="审批模式" min-width="110" />
        <el-table-column prop="assigneeType" label="处理人类型" min-width="120" />
        <el-table-column prop="assigneeValue" label="处理人值" min-width="160" show-overflow-tooltip />
        <el-table-column prop="nextNodeCode" label="下一节点" min-width="130" />
        <el-table-column prop="rejectToNodeCode" label="驳回节点" min-width="130" />
        <el-table-column label="条件数" width="90">
          <template #default="{ row }">{{ row.conditions?.length || 0 }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openNode(row)">编辑</el-button>
            <el-button link type="danger" @click="deleteNode(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-drawer>

    <el-dialog v-model="nodeDialog.visible" v-draggable :title="nodeDialog.id ? '编辑流程节点' : '新增流程节点'" width="780px">
      <el-form :model="nodeForm" label-position="top">
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="节点编码" required>
              <el-input v-model="nodeForm.nodeCode" placeholder="如 LEGAL_REVIEW" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="节点名称" required>
              <el-input v-model="nodeForm.nodeName" placeholder="如 法务审查" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="节点类型" required>
              <el-input v-model="nodeForm.nodeType" placeholder="APPROVAL" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="审批模式" required>
              <el-input v-model="nodeForm.approveMode" placeholder="ANY" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排序" required>
              <el-input-number v-model="nodeForm.sortOrder" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="处理人类型" required>
              <el-input v-model="nodeForm.assigneeType" placeholder="USER / ROLE / DEPT_MANAGER" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处理人值" required>
              <el-input v-model="nodeForm.assigneeValue" placeholder="用户 ID、角色码或部门值" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="下一节点编码">
              <el-input v-model="nodeForm.nextNodeCode" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="驳回节点编码">
              <el-input v-model="nodeForm.rejectToNodeCode" clearable />
            </el-form-item>
          </el-col>
        </el-row>

        <div class="condition-header">
          <span>流转条件</span>
          <el-button :icon="Plus" @click="addCondition">新增条件</el-button>
        </div>
        <div v-if="nodeForm.conditions?.length" class="condition-list">
          <div v-for="(condition, index) in nodeForm.conditions" :key="index" class="condition-row">
            <el-input v-model="condition.conditionCode" placeholder="条件编码" />
            <el-input v-model="condition.fieldName" placeholder="字段名" />
            <el-input v-model="condition.operator" placeholder="操作符" />
            <el-input v-model="condition.compareValue" placeholder="比较值" />
            <el-input v-model="condition.targetNodeCode" placeholder="目标节点" />
            <el-input-number v-model="condition.sortOrder" :min="0" controls-position="right" />
            <el-button :icon="Delete" circle @click="removeCondition(index)" />
          </div>
        </div>
        <el-empty v-else description="暂无流转条件" :image-size="80" />
      </el-form>
      <template #footer>
        <el-button @click="nodeDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="nodeDialog.loading" @click="submitNode">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Connection, Delete, Edit, Plus, Refresh, Search, SwitchButton, View } from '@element-plus/icons-vue'
import {
  createWorkflowDefinitionApi,
  createWorkflowNodeApi,
  deleteWorkflowNodeApi,
  disableWorkflowDefinitionApi,
  enableWorkflowDefinitionApi,
  getWorkflowDefinitionApi,
  getWorkflowDefinitionsApi,
  updateWorkflowDefinitionApi,
  updateWorkflowNodeApi
} from '@/api/workflow'
import type {
  WorkflowConditionReq,
  WorkflowDefinition,
  WorkflowDefinitionQuery,
  WorkflowDefinitionReq,
  WorkflowNode,
  WorkflowNodeReq
} from '@/types/workflow'
import { formatDate } from '@/utils/format'
import {
  bizModuleMap,
  bizModuleOptions,
  scenarioMap,
  scenarioOptions,
  bizCategoryMap,
  bizCategoryOptions,
  getMappedValue
} from '@/utils/fieldMapping'

const loading = ref(false)
const definitions = ref<WorkflowDefinition[]>([])
const nodes = ref<WorkflowNode[]>([])
const total = ref(0)
const enabledFilter = ref('')

const query = reactive<WorkflowDefinitionQuery>({
  scenario: '',
  bizType: '',
  page: 1,
  size: 20
})

const definitionDialog = reactive({
  visible: false,
  loading: false,
  id: ''
})

const nodeDrawer = reactive({
  visible: false,
  loading: false,
  definitionId: '',
  definitionName: ''
})

const nodeDialog = reactive({
  visible: false,
  loading: false,
  id: ''
})

const definitionForm = reactive<WorkflowDefinitionReq>({
  name: '',
  scenario: '',
  bizModule: '',
  bizType: '',
  deptId: '',
  businessCategory: ''
})

const nodeForm = reactive<WorkflowNodeReq>({
  nodeCode: '',
  nodeName: '',
  nodeType: 'APPROVAL',
  approveMode: 'ANY',
  assigneeType: 'USER',
  assigneeValue: '',
  sortOrder: 10,
  nextNodeCode: '',
  rejectToNodeCode: '',
  conditions: []
})

const compact = <T extends Record<string, unknown>>(data: T): Partial<T> => {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== '' && value !== undefined && value !== null)) as Partial<T>
}

const buildDefinitionParams = () => {
  return compact({
    ...query,
    enabled: enabledFilter.value === '' ? undefined : enabledFilter.value === 'true'
  }) as WorkflowDefinitionQuery
}

const fetchDefinitions = async () => {
  loading.value = true
  try {
    const result = await getWorkflowDefinitionsApi(buildDefinitionParams())
    definitions.value = result.list || result.records || []
    total.value = result.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const resetDefinitionForm = () => {
  definitionForm.name = ''
  definitionForm.scenario = ''
  definitionForm.bizModule = ''
  definitionForm.bizType = ''
  definitionForm.deptId = ''
  definitionForm.businessCategory = ''
}

const openDefinition = (row?: WorkflowDefinition) => {
  resetDefinitionForm()
  definitionDialog.id = row?.id || ''
  if (row) {
    definitionForm.name = row.name
    definitionForm.scenario = row.scenario
    definitionForm.bizModule = row.bizModule
    definitionForm.bizType = row.bizType
    definitionForm.deptId = row.deptId || ''
    definitionForm.businessCategory = row.businessCategory || ''
  }
  definitionDialog.visible = true
}

const validateDefinition = () => {
  return definitionForm.name.trim()
    && definitionForm.scenario.trim()
    && definitionForm.bizModule.trim()
    && definitionForm.bizType.trim()
}

const submitDefinition = async () => {
  if (!validateDefinition()) {
    ElMessage.warning('请填写流程名称、场景、业务模块和业务类型')
    return
  }
  definitionDialog.loading = true
  try {
    const payload = compact(definitionForm) as WorkflowDefinitionReq
    if (definitionDialog.id) {
      await updateWorkflowDefinitionApi(definitionDialog.id, payload)
    } else {
      await createWorkflowDefinitionApi(payload)
    }
    ElMessage.success('流程定义已保存')
    definitionDialog.visible = false
    fetchDefinitions()
  } catch (error) {
    console.error(error)
  } finally {
    definitionDialog.loading = false
  }
}

const toggleDefinition = async (row: WorkflowDefinition) => {
  const actionText = row.enabled ? '停用' : '启用'
  try {
    await ElMessageBox.confirm(`确定${actionText}流程 "${row.name}" 吗？`, `${actionText}确认`, {
      confirmButtonText: actionText,
      cancelButtonText: '取消',
      type: row.enabled ? 'warning' : 'info'
    })
    if (row.enabled) {
      await disableWorkflowDefinitionApi(row.id)
    } else {
      await enableWorkflowDefinitionApi(row.id)
    }
    ElMessage.success(`流程已${actionText}`)
    fetchDefinitions()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const openNodes = async (row: WorkflowDefinition) => {
  nodeDrawer.definitionId = row.id
  nodeDrawer.definitionName = row.name
  nodeDrawer.visible = true
  await fetchDefinitionDetail()
}

const fetchDefinitionDetail = async () => {
  if (!nodeDrawer.definitionId) return
  nodeDrawer.loading = true
  try {
    const detail = await getWorkflowDefinitionApi(nodeDrawer.definitionId)
    nodes.value = detail.nodes || []
    nodeDrawer.definitionName = detail.name
  } catch (error) {
    console.error(error)
  } finally {
    nodeDrawer.loading = false
  }
}

const resetNodeForm = () => {
  nodeForm.nodeCode = ''
  nodeForm.nodeName = ''
  nodeForm.nodeType = 'APPROVAL'
  nodeForm.approveMode = 'ANY'
  nodeForm.assigneeType = 'USER'
  nodeForm.assigneeValue = ''
  nodeForm.sortOrder = 10
  nodeForm.nextNodeCode = ''
  nodeForm.rejectToNodeCode = ''
  nodeForm.conditions = []
}

const cloneConditions = (conditions?: WorkflowNode['conditions']): WorkflowConditionReq[] => {
  return (conditions || []).map(item => ({
    conditionCode: item.conditionCode || '',
    fieldName: item.fieldName || '',
    operator: item.operator || '',
    compareValue: item.compareValue || '',
    targetNodeCode: item.targetNodeCode || '',
    sortOrder: item.sortOrder || 1
  }))
}

const openNode = (row?: WorkflowNode) => {
  resetNodeForm()
  nodeDialog.id = row?.id || ''
  if (row) {
    nodeForm.nodeCode = row.nodeCode
    nodeForm.nodeName = row.nodeName
    nodeForm.nodeType = row.nodeType
    nodeForm.approveMode = row.approveMode
    nodeForm.assigneeType = row.assigneeType
    nodeForm.assigneeValue = row.assigneeValue
    nodeForm.sortOrder = row.sortOrder
    nodeForm.nextNodeCode = row.nextNodeCode || ''
    nodeForm.rejectToNodeCode = row.rejectToNodeCode || ''
    nodeForm.conditions = cloneConditions(row.conditions)
  }
  nodeDialog.visible = true
}

const addCondition = () => {
  nodeForm.conditions = nodeForm.conditions || []
  nodeForm.conditions.push({
    conditionCode: '',
    fieldName: '',
    operator: '==',
    compareValue: '',
    targetNodeCode: '',
    sortOrder: nodeForm.conditions.length + 1
  })
}

const removeCondition = (index: number) => {
  nodeForm.conditions?.splice(index, 1)
}

const validateNode = () => {
  return nodeForm.nodeCode.trim()
    && nodeForm.nodeName.trim()
    && nodeForm.nodeType.trim()
    && nodeForm.approveMode.trim()
    && nodeForm.assigneeType.trim()
    && nodeForm.assigneeValue.trim()
}

const submitNode = async () => {
  if (!nodeDrawer.definitionId || !validateNode()) {
    ElMessage.warning('请填写节点必填信息')
    return
  }
  nodeDialog.loading = true
  try {
    const payload = compact({
      ...nodeForm,
      conditions: nodeForm.conditions?.filter(item =>
        item.conditionCode.trim()
        && item.fieldName.trim()
        && item.operator.trim()
        && item.targetNodeCode.trim()
      )
    }) as WorkflowNodeReq
    if (nodeDialog.id) {
      await updateWorkflowNodeApi(nodeDrawer.definitionId, nodeDialog.id, payload)
    } else {
      await createWorkflowNodeApi(nodeDrawer.definitionId, payload)
    }
    ElMessage.success('流程节点已保存')
    nodeDialog.visible = false
    fetchDefinitionDetail()
  } catch (error) {
    console.error(error)
  } finally {
    nodeDialog.loading = false
  }
}

const deleteNode = async (row: WorkflowNode) => {
  try {
    await ElMessageBox.confirm(`确定删除节点 "${row.nodeName}" 吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteWorkflowNodeApi(nodeDrawer.definitionId, row.id)
    ElMessage.success('流程节点已删除')
    fetchDefinitionDetail()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

watch(enabledFilter, () => {
  query.page = 1
  fetchDefinitions()
})

onMounted(fetchDefinitions)
</script>

<style scoped>
.workflow-page {
  height: calc(100vh - 120px);
}

.workflow-card {
  height: 100%;
  border-radius: 8px;
}

.page-header,
.page-title,
.page-actions,
.node-toolbar,
.condition-header {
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
  width: 160px;
}

.query-select {
  width: 120px;
}

.table-pagination {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}

.node-toolbar {
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 8px;
  background: #f8fafc;
}

.condition-header {
  justify-content: space-between;
  padding: 10px 0;
  color: var(--bd-color-ink);
  font-weight: 800;
}

.condition-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.condition-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(92px, 1fr)) 110px 40px;
  gap: 8px;
  align-items: center;
  padding: 10px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 8px;
  background: #f8fafc;
}

@media (max-width: 900px) {
  .condition-row {
    grid-template-columns: 1fr;
  }
}
</style>
