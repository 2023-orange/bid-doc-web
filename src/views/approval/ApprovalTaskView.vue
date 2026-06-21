<template>
  <div class="approval-page">
    <el-card shadow="never" class="approval-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Checked /></el-icon>
            <span>我的审批任务</span>
          </div>
          <div class="page-actions">
            <el-select v-model="status" clearable filterable placeholder="任务状态" class="status-select">
              <el-option label="待处理" value="PENDING" />
              <el-option label="已通过" value="APPROVED" />
              <el-option label="已拒绝" value="REJECTED" />
              <el-option label="已转交" value="TRANSFERRED" />
              <el-option label="已撤回" value="WITHDRAWN" />
              <el-option label="已终止" value="TERMINATED" />
            </el-select>
            <el-button :icon="Refresh" :loading="loading" @click="fetchTasks">刷新</el-button>
          </div>
        </div>
      </template>

      <el-table :data="tasks" v-loading="loading" border stripe>
        <el-table-column label="审批事项" min-width="260">
          <template #default="{ row }">
            <div class="subject-cell">
              <div class="subject-title">{{ approvalSubject(row) }}</div>
              <div class="subject-meta">
                <el-tag size="small" effect="plain">{{ businessTypeLabel(row) }}</el-tag>
                <span>{{ row.nodeName || '节点待返回' }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="业务对象" min-width="260">
          <template #default="{ row }">
            <div class="business-cell">
              <div class="business-title">{{ businessObjectTitle(row) }}</div>
              <div class="business-meta">
                <span>{{ businessObjectSubtitle(row) }}</span>
                <el-popover placement="top" width="360" trigger="click">
                  <template #reference>
                    <el-button link type="primary" class="tech-trigger">技术信息</el-button>
                  </template>
                  <dl class="tech-list">
                    <template v-for="item in technicalFields(row)" :key="item.label">
                      <dt>{{ item.label }}</dt>
                      <dd>{{ item.value }}</dd>
                    </template>
                  </dl>
                </el-popover>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="当前节点" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.nodeName || '-' }}</template>
        </el-table-column>
        <el-table-column label="任务状态" width="120">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="plain">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="意见/说明" min-width="220" show-overflow-tooltip>
          <template #default="{ row }">{{ row.comment || row.actionComment || '-' }}</template>
        </el-table-column>
        <el-table-column label="时间" min-width="190">
          <template #default="{ row }">
            <div class="time-cell">
              <span>创建 {{ formatDate(row.createdAt) }}</span>
              <span v-if="row.handledAt">处理 {{ formatDate(row.handledAt) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <div v-if="isPendingTask(row)" class="action-group">
              <el-button link type="success" :icon="Check" @click="openHandle(row.taskId, 'approve')">
                同意当前节点
              </el-button>
              <el-button link type="danger" :icon="Close" @click="openHandle(row.taskId, 'reject')">
                拒绝当前节点
              </el-button>
              <el-dropdown trigger="click" @command="(command: string) => handleMoreCommand(command, row)">
                <el-button link type="primary" :icon="MoreFilled">更多</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="transfer">转交</el-dropdown-item>
                    <el-dropdown-item command="addSign">加签</el-dropdown-item>
                    <el-dropdown-item command="withdraw">撤回审批</el-dropdown-item>
                    <el-dropdown-item v-if="authStore.isSuperAdmin" command="terminate">
                      终止审批
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <div v-else class="result-state">
              <el-icon><CircleCheckFilled /></el-icon>
              <div>
                <div class="result-title">{{ statusLabel(row.status) }}</div>
                <div class="result-meta">{{ row.handledAt ? formatDate(row.handledAt) : '无需处理' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="handleDialog.visible"
      :title="handleDialog.action === 'approve' ? '同意当前节点' : '拒绝当前节点'"
      width="480px"
    >
      <el-alert
        :title="handleDialog.action === 'approve' ? '本次操作只处理当前节点。若这是最后一个节点，后端会推进整个流程完成。' : '拒绝后将按后端流程规则处理当前任务。'"
        type="info"
        show-icon
        :closable="false"
        class="dialog-alert"
      />
      <el-form label-position="top">
        <el-form-item label="审批意见">
          <el-input
            v-model="handleDialog.comment"
            type="textarea"
            :rows="4"
            :disabled="handleDialog.loading"
            placeholder="请输入本节点处理意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="handleDialog.loading" @click="handleDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="handleDialog.loading" @click="submitHandle">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="flowDialog.visible" :title="flowDialog.title" width="500px">
      <el-form label-position="top">
        <el-form-item v-if="flowDialog.action === 'transfer'" label="目标处理人">
          <el-input
            v-model="flowDialog.userId"
            :disabled="flowDialog.loading"
            placeholder="请输入目标处理人用户 ID"
          />
        </el-form-item>
        <el-form-item v-if="flowDialog.action === 'addSign'" label="加签处理人">
          <el-input
            v-model="flowDialog.userId"
            :disabled="flowDialog.loading"
            placeholder="请输入加签人用户 ID"
          />
        </el-form-item>
        <el-form-item :label="flowDialog.action === 'terminate' ? '终止原因' : '处理说明'">
          <el-input
            v-model="flowDialog.comment"
            type="textarea"
            :rows="4"
            :disabled="flowDialog.loading"
            :placeholder="flowDialog.action === 'terminate' ? '请输入终止原因' : '可选'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="flowDialog.loading" @click="flowDialog.visible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="flowDialog.loading"
          :disabled="isFlowSubmitDisabled"
          @click="submitFlowAction"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Check, Checked, CircleCheckFilled, Close, MoreFilled, Refresh } from '@element-plus/icons-vue'
import {
  addSignApprovalTaskApi,
  approveTaskApi,
  getApprovalTasksApi,
  rejectTaskApi,
  terminateApprovalApi,
  transferApprovalTaskApi,
  withdrawApprovalApi
} from '@/api/approval'
import type { ApprovalTask } from '@/types/approval'
import { useAuthStore } from '@/stores/auth'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'

const authStore = useAuthStore()
const loading = ref(false)
const status = ref('')
const tasks = ref<ApprovalTask[]>([])

const handleDialog = reactive({
  visible: false,
  loading: false,
  taskId: '',
  action: 'approve' as 'approve' | 'reject',
  comment: ''
})

const flowDialog = reactive({
  visible: false,
  loading: false,
  action: 'transfer' as 'transfer' | 'addSign' | 'withdraw' | 'terminate',
  title: '',
  taskId: '',
  instanceId: '',
  userId: '',
  comment: ''
})

const statusMap: Record<string, { label: string; type: 'primary' | 'success' | 'warning' | 'info' | 'danger' }> = {
  PENDING: { label: '待处理', type: 'warning' },
  APPROVED: { label: '已通过', type: 'success' },
  REJECTED: { label: '已拒绝', type: 'danger' },
  TRANSFERRED: { label: '已转交', type: 'info' },
  WITHDRAWN: { label: '已撤回', type: 'info' },
  CANCELLED: { label: '已取消', type: 'info' },
  TERMINATED: { label: '已终止', type: 'danger' }
}

const businessTypeMap: Record<string, string> = {
  DOCUMENT: '资料审批',
  CHECKLIST_ITEM: '清单项审批',
  PROJECT: '项目审批',
  BID_DOC: '投标资料',
  ARCHIVE: '归档审批'
}

const isFlowSubmitDisabled = computed(() => {
  if (flowDialog.loading) return true
  if (flowDialog.action === 'transfer' || flowDialog.action === 'addSign') {
    return !flowDialog.userId.trim()
  }
  if (flowDialog.action === 'terminate') {
    return !flowDialog.comment.trim()
  }
  return false
})

const isPendingTask = (row: ApprovalTask) => row.status === 'PENDING'

const statusLabel = (value?: string) => {
  if (!value) return '未知状态'
  return statusMap[value]?.label || value
}

const statusTagType = (value?: string) => {
  if (!value) return 'info'
  return statusMap[value]?.type || 'info'
}

const shortId = (value?: string) => {
  if (!value) return ''
  return value.length > 8 ? value.slice(-8) : value
}

const businessTypeLabel = (row: ApprovalTask) => {
  const type = row.bizType || row.bizModule || ''
  return businessTypeMap[type] || type || '业务审批'
}

const approvalSubject = (row: ApprovalTask) => {
  return row.definitionName || `${businessTypeLabel(row)}流程`
}

const businessObjectTitle = (row: ApprovalTask) => {
  return (
    row.businessTitle ||
    row.documentName ||
    row.checklistItemName ||
    row.projectName ||
    (row.documentId ? `资料 #${shortId(row.documentId)}` : '') ||
    (row.bizId ? `${businessTypeLabel(row)} #${shortId(row.bizId)}` : '') ||
    '业务对象待返回'
  )
}

const businessObjectSubtitle = (row: ApprovalTask) => {
  const names = [
    row.projectName && `项目：${row.projectName}`,
    row.documentNo && `资料编号：${row.documentNo}`,
    row.submitterName && `提交人：${row.submitterName}`,
    row.approverName && `审批人：${row.approverName}`
  ].filter(Boolean)

  if (names.length) return names.join(' / ')
  if (row.bizId || row.documentId) return '已隐藏底层 ID，可点技术信息查看'
  return '后端暂未返回业务摘要'
}

const technicalFields = (row: ApprovalTask) => [
  { label: '任务 ID', value: row.taskId || '-' },
  { label: '实例 ID', value: row.instanceId || '-' },
  { label: '资料 ID', value: row.documentId || '-' },
  { label: '业务 ID', value: row.bizId || '-' },
  { label: '业务模块', value: row.bizModule || '-' },
  { label: '业务类型', value: row.bizType || '-' },
  { label: '审批人 ID', value: row.approverUserId || '-' },
  { label: '处理人 ID', value: row.handlerUserId || '-' }
]

const fetchTasks = async () => {
  loading.value = true
  try {
    tasks.value = await getApprovalTasksApi({ status: status.value || undefined })
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const openHandle = (taskId: string, action: 'approve' | 'reject') => {
  handleDialog.taskId = taskId
  handleDialog.action = action
  handleDialog.comment = ''
  handleDialog.visible = true
}

const handleMoreCommand = (command: string, row: ApprovalTask) => {
  if (!isPendingTask(row)) return
  flowDialog.action = command as typeof flowDialog.action
  flowDialog.taskId = row.taskId
  flowDialog.instanceId = row.instanceId
  flowDialog.userId = ''
  flowDialog.comment = ''
  const titleMap = {
    transfer: '转交当前节点',
    addSign: '加签当前节点',
    withdraw: '撤回审批流程',
    terminate: '终止审批流程'
  }
  flowDialog.title = titleMap[flowDialog.action]
  flowDialog.visible = true
}

const submitHandle = async () => {
  handleDialog.loading = true
  try {
    if (handleDialog.action === 'approve') {
      await approveTaskApi(handleDialog.taskId, { comment: handleDialog.comment })
      ElMessage.success('当前节点已同意，流程状态以刷新后的列表为准')
    } else {
      await rejectTaskApi(handleDialog.taskId, { comment: handleDialog.comment })
      ElMessage.success('当前节点已拒绝')
    }
    handleDialog.visible = false
    fetchTasks()
  } catch (error) {
    console.error(error)
  } finally {
    handleDialog.loading = false
  }
}

const submitFlowAction = async () => {
  flowDialog.loading = true
  try {
    if (flowDialog.action === 'transfer') {
      await transferApprovalTaskApi(flowDialog.taskId, {
        targetUserId: flowDialog.userId.trim(),
        comment: flowDialog.comment || undefined
      })
    }
    if (flowDialog.action === 'addSign') {
      await addSignApprovalTaskApi(flowDialog.taskId, {
        assigneeUserId: flowDialog.userId.trim(),
        comment: flowDialog.comment || undefined
      })
    }
    if (flowDialog.action === 'withdraw') {
      await withdrawApprovalApi(flowDialog.instanceId, { comment: flowDialog.comment || undefined })
    }
    if (flowDialog.action === 'terminate') {
      await terminateApprovalApi(flowDialog.instanceId, { reason: flowDialog.comment.trim() })
    }
    ElMessage.success('操作成功')
    flowDialog.visible = false
    fetchTasks()
  } catch (error) {
    console.error(error)
  } finally {
    flowDialog.loading = false
  }
}

watch(status, fetchTasks)
onMounted(fetchTasks)
</script>

<style scoped>
.approval-page {
  height: calc(100vh - 120px);
}

.approval-card {
  height: 100%;
  border-radius: 8px;
}

.page-header,
.page-title,
.page-actions {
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

.status-select {
  width: 160px;
}

.subject-cell,
.business-cell,
.time-cell {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.subject-title,
.business-title {
  overflow: hidden;
  color: var(--bd-color-ink);
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.subject-meta,
.business-meta {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  color: var(--bd-color-muted);
  font-size: 12px;
}

.business-meta span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tech-trigger {
  flex: 0 0 auto;
  padding: 0;
  font-size: 12px;
}

.tech-list {
  display: grid;
  grid-template-columns: 82px 1fr;
  gap: 8px 12px;
  margin: 0;
  font-size: 12px;
}

.tech-list dt {
  color: var(--bd-color-muted);
}

.tech-list dd {
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
  color: var(--bd-color-ink);
}

.time-cell {
  color: var(--bd-color-muted);
  font-size: 12px;
}

.action-group {
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.result-state {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  color: var(--bd-color-muted);
}

.result-state .el-icon {
  color: var(--bd-color-success);
}

.result-title {
  color: var(--bd-color-text);
  font-weight: 700;
  line-height: 18px;
}

.result-meta {
  color: var(--bd-color-muted);
  font-size: 12px;
  line-height: 18px;
}

.dialog-alert {
  margin-bottom: 14px;
}
</style>
