<template>
  <div class="project-workbench-page">
    <!-- 顶部项目摘要 -->
    <el-card shadow="never" class="summary-card" v-loading="loading">
      <div class="summary-header">
        <div class="summary-title">
          <el-button :icon="ArrowLeft" text @click="router.push('/projects')" />
          <h2>{{ workbench?.summary.projectName || '项目工作台' }}</h2>
          <el-tag v-if="workbench?.summary.projectStatus" :type="getStatusType(workbench.summary.projectStatus)" effect="plain">
            {{ getMappedValue(workbench.summary.projectStatus, projectStatusMap) }}
          </el-tag>
          <el-tag v-if="workbench?.summary.readOnly" type="info" effect="plain">只读</el-tag>
        </div>
      </div>

      <div class="summary-stats" v-if="workbench">
        <div class="stat-card">
          <div class="stat-label">项目编号</div>
          <div class="stat-value">{{ workbench.summary.projectNo }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">项目阶段</div>
          <div class="stat-value">{{ getMappedValue(workbench.summary.projectStage, projectStageMap) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">投标截止</div>
          <div class="stat-value">{{ formatDate(workbench.summary.bidDeadline) }}</div>
        </div>
        <div class="stat-card highlight">
          <div class="stat-label">清单完成率</div>
          <div class="stat-value">{{ workbench.summary.checklistCompletionRate }}%</div>
        </div>
        <div class="stat-card" :class="{ warning: workbench.summary.riskCount > 0 }">
          <div class="stat-label">风险提示</div>
          <div class="stat-value">{{ workbench.summary.riskCount }}</div>
        </div>
      </div>

      <!-- 风险提示 -->
      <div class="risk-alerts" v-if="workbench && workbench.riskSummaries.length > 0">
        <el-alert
          v-for="risk in workbench.riskSummaries"
          :key="risk.code"
          :title="`${risk.name}: ${risk.count} 项`"
          :type="getRiskType(risk.level)"
          :closable="false"
        />
      </div>
    </el-card>

    <!-- Tab工作区 -->
    <el-tabs v-model="activeTab" class="workbench-tabs">
      <!-- 概览 -->
      <el-tab-pane label="概览" name="OVERVIEW">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>项目概览</span>
            </div>
          </template>
          <div class="overview-grid" v-if="workbench">
            <div class="overview-section">
              <h3>组织信息</h3>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="归属部门">{{ workbench.organization.ownerDeptName }}</el-descriptions-item>
                <el-descriptions-item label="事业部">{{ workbench.organization.businessUnit || '-' }}</el-descriptions-item>
                <el-descriptions-item label="项目负责人">
                  <el-tag v-for="owner in workbench.organization.owners" :key="owner.userId" size="small">
                    {{ owner.userName }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="资料负责人">
                  <el-tag v-for="owner in workbench.organization.materialOwners" :key="owner.userId" size="small" type="success">
                    {{ owner.userName }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="参与人数" :span="2">{{ workbench.organization.participantCount }}</el-descriptions-item>
              </el-descriptions>
            </div>

            <div class="overview-section">
              <h3>清单统计</h3>
              <el-descriptions :column="2" border>
                <el-descriptions-item label="总数">{{ workbench.checklistStats.total }}</el-descriptions-item>
                <el-descriptions-item label="已完成">{{ workbench.checklistStats.complete }}</el-descriptions-item>
                <el-descriptions-item label="待收集">{{ workbench.checklistStats.pendingCollect }}</el-descriptions-item>
                <el-descriptions-item label="待审核">{{ workbench.checklistStats.pendingReview }}</el-descriptions-item>
                <el-descriptions-item label="需补充">{{ workbench.checklistStats.needSupplement }}</el-descriptions-item>
                <el-descriptions-item label="已归档">{{ workbench.checklistStats.archived }}</el-descriptions-item>
                <el-descriptions-item label="已逾期">
                  <span :class="{ 'text-danger': workbench.checklistStats.overdue > 0 }">
                    {{ workbench.checklistStats.overdue }}
                  </span>
                </el-descriptions-item>
                <el-descriptions-item label="绑定资料数">{{ workbench.checklistStats.boundDocumentCount }}</el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 项目基本信息 -->
      <el-tab-pane label="项目基本信息" name="PROJECT_BASIC_INFO">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>项目基本信息</span>
              <el-button v-if="!workbench?.summary.readOnly" type="primary" size="small" @click="handleEditProject">编辑</el-button>
            </div>
          </template>
          <el-descriptions :column="2" border v-if="workbench">
            <el-descriptions-item label="项目编号">{{ workbench.basicInfo.projectNo }}</el-descriptions-item>
            <el-descriptions-item label="项目名称">{{ workbench.basicInfo.projectName }}</el-descriptions-item>
            <el-descriptions-item label="招标单位">{{ workbench.basicInfo.tenderUnit || '-' }}</el-descriptions-item>
            <el-descriptions-item label="项目类型">{{ getMappedValue(workbench.basicInfo.projectType, projectTypeMap) }}</el-descriptions-item>
            <el-descriptions-item label="项目阶段">{{ getMappedValue(workbench.basicInfo.projectStage, projectStageMap) }}</el-descriptions-item>
            <el-descriptions-item label="项目状态">{{ getMappedValue(workbench.basicInfo.projectStatus, projectStatusMap) }}</el-descriptions-item>
            <el-descriptions-item label="投标截止时间">{{ formatDate(workbench.basicInfo.bidDeadline) }}</el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">{{ workbench.basicInfo.remark || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-tab-pane>

      <!-- 成员职责 -->
      <el-tab-pane label="成员职责" name="MEMBER_RESPONSIBILITIES">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>成员职责</span>
              <el-button v-if="!workbench?.summary.readOnly" type="primary" size="small" @click="handleAddMember">添加成员</el-button>
            </div>
          </template>
          <el-table :data="workbench?.memberResponsibilities" border stripe v-if="workbench">
            <el-table-column prop="userName" label="成员姓名" min-width="120" />
            <el-table-column prop="memberRole" label="角色" min-width="120" />
            <el-table-column prop="assignedChecklistCount" label="分配清单数" width="120" />
            <el-table-column prop="completedChecklistCount" label="已完成数" width="120" />
            <el-table-column label="完成率" width="100">
              <template #default="{ row }">
                {{ row.assignedChecklistCount > 0 ? Math.round((row.completedChecklistCount / row.assignedChecklistCount) * 100) : 0 }}%
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right" v-if="!workbench.summary.readOnly">
              <template #default="{ row }">
                <el-button link type="danger" @click="handleRemoveMember(row.userId)">移除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无成员" />
        </el-card>
      </el-tab-pane>

      <!-- 资料清单 -->
      <el-tab-pane label="资料清单" name="CHECKLIST">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>资料清单</span>
              <div v-if="!workbench?.summary.readOnly">
                <el-input v-model="templateId" placeholder="模板 ID" style="width: 180px; margin-right: 8px;" />
                <el-button type="primary" size="small" :loading="generating" @click="handleGenerateChecklist">生成清单</el-button>
              </div>
            </div>
          </template>
          <el-table :data="workbench?.checklist" border stripe v-if="workbench">
            <el-table-column prop="itemName" label="清单项" min-width="200" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="120">
              <template #default="{ row }">
                <el-tag :type="getChecklistStatusType(row.status)" effect="plain">
                  {{ getMappedValue(row.status, checklistStatusMap) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="ownerUserName" label="负责人" width="120" />
            <el-table-column prop="deadline" label="截止时间" width="180">
              <template #default="{ row }">
                <span :class="{ 'text-danger': row.overdue }">{{ formatDate(row.deadline) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="boundDocumentCount" label="已绑定资料" width="120" />
            <el-table-column label="操作" width="280" fixed="right" v-if="!workbench.summary.readOnly">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleAssignOwner(row)">分配负责人</el-button>
                <el-button link type="primary" size="small" @click="handleBindDocument(row)">绑定资料</el-button>
                <el-button link type="primary" size="small" @click="handleSubmitApproval(row)">提交审批</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无清单，请先生成清单" />
        </el-card>
      </el-tab-pane>

      <!-- 项目文件 -->
      <el-tab-pane label="项目文件" name="PROJECT_FILES">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>项目文件</span>
              <el-button type="primary" size="small" @click="handleViewFolder">查看文件夹</el-button>
            </div>
          </template>
          <el-table :data="workbench?.projectFiles" border stripe v-if="workbench">
            <el-table-column prop="name" label="文件名" min-width="260" show-overflow-tooltip />
            <el-table-column prop="folderPath" label="文件夹路径" min-width="200" show-overflow-tooltip />
            <el-table-column prop="currentVersionNo" label="版本" width="80" />
            <el-table-column prop="latestMime" label="类型" width="140" />
            <el-table-column label="大小" width="120">
              <template #default="{ row }">{{ formatFileSize(row.fileSize) }}</template>
            </el-table-column>
            <el-table-column prop="updatedAt" label="更新时间" width="180">
              <template #default="{ row }">{{ formatDate(row.updatedAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleViewDocument(row.id)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无项目文件" />
        </el-card>
      </el-tab-pane>

      <!-- 关联审批 -->
      <el-tab-pane label="关联审批" name="RELATED_APPROVALS">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>关联审批</span>
              <el-tag type="info" size="small">仅聚合展示，不提供审批处理</el-tag>
            </div>
          </template>
          <el-table :data="workbench?.approvalSummaries" border stripe v-if="workbench">
            <el-table-column prop="businessTitle" label="业务标题" min-width="240" show-overflow-tooltip />
            <el-table-column prop="bizModule" label="业务模块" width="120">
              <template #default="{ row }">
                {{ getMappedValue(row.bizModule, bizModuleMap) }}
              </template>
            </el-table-column>
            <el-table-column prop="instanceStatusName" label="实例状态" width="120">
              <template #default="{ row }">
                <el-tag :type="getApprovalStatusType(row.instanceStatus)" effect="plain">
                  {{ getMappedValue(row.instanceStatus, approvalStatusMap, row.instanceStatusName) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="submitterName" label="提交人" width="120" />
            <el-table-column prop="currentNodeName" label="当前节点" width="140" />
            <el-table-column prop="currentApproverName" label="当前处理人" width="120" />
            <el-table-column prop="createdAt" label="提交时间" width="180">
              <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleViewApproval(row.instanceId)">查看详情</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无关联审批" />
        </el-card>
      </el-tab-pane>

      <!-- 归档记录 -->
      <el-tab-pane label="归档记录" name="ARCHIVE_RECORDS">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>归档记录</span>
            </div>
          </template>
          <el-table :data="workbench?.archiveRecords" border stripe v-if="workbench">
            <el-table-column prop="archiveNo" label="归档编号" width="200" />
            <el-table-column prop="archivedBy" label="归档人" width="120" />
            <el-table-column prop="archivedAt" label="归档时间" width="180">
              <template #default="{ row }">{{ formatDate(row.archivedAt) }}</template>
            </el-table-column>
            <el-table-column label="清单完成情况" width="150">
              <template #default="{ row }">{{ row.checklistComplete }} / {{ row.checklistTotal }}</template>
            </el-table-column>
            <el-table-column prop="documentTotal" label="固化资料数" width="120" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleViewArchive(row.id)">查看快照</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无归档记录" />
        </el-card>
      </el-tab-pane>

      <!-- 操作日志 -->
      <el-tab-pane label="操作日志" name="OPERATION_LOGS">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>操作日志</span>
            </div>
          </template>
          <el-table :data="workbench?.operationLogs" border stripe v-if="workbench">
            <el-table-column prop="operatorName" label="操作人" width="120" />
            <el-table-column prop="operationType" label="操作类型" width="140" />
            <el-table-column prop="operationTarget" label="操作对象" width="180" />
            <el-table-column prop="operationDetail" label="操作详情" min-width="260" show-overflow-tooltip />
            <el-table-column prop="operatedAt" label="操作时间" width="180">
              <template #default="{ row }">{{ formatDate(row.operatedAt) }}</template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无操作日志" />
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { getProjectWorkbenchApi, removeProjectMemberApi } from '@/api/project'
import { generateProjectChecklistApi } from '@/api/projectChecklist'
import type { ProjectWorkbenchDetail, ProjectWorkbenchChecklistItem } from '@/types/project'
import { formatDate } from '@/utils/format'
import { formatFileSize } from '@/utils/file'
import {
  getMappedValue,
  projectTypeMap,
  projectStageMap,
  projectStatusMap,
  checklistStatusMap,
  bizModuleMap,
  approvalStatusMap
} from '@/utils/fieldMapping'

const route = useRoute()
const router = useRouter()
const projectId = route.params.id as string

const loading = ref(false)
const generating = ref(false)
const workbench = ref<ProjectWorkbenchDetail | null>(null)
const activeTab = ref('OVERVIEW')
const templateId = ref('')

const fetchWorkbench = async () => {
  loading.value = true
  try {
    workbench.value = await getProjectWorkbenchApi(projectId)
  } catch (error) {
    console.error(error)
    ElMessage.error('加载项目工作台失败')
  } finally {
    loading.value = false
  }
}

const getStatusType = (status: string) => {
  const map: Record<string, any> = {
    NORMAL: 'success',
    PAUSED: 'warning',
    ARCHIVED: 'info',
    CANCELLED: 'danger',
    DELETED: 'danger'
  }
  return map[status] || ''
}

const getRiskType = (level: string) => {
  const map: Record<string, any> = {
    HIGH: 'error',
    MEDIUM: 'warning',
    LOW: 'info'
  }
  return map[level] || 'info'
}

const getChecklistStatusType = (status: string) => {
  const map: Record<string, any> = {
    PENDING_COLLECT: 'info',
    PENDING_REVIEW: 'warning',
    COMPLETE: 'success',
    NEED_SUPPLEMENT: 'danger',
    ARCHIVED: ''
  }
  return map[status] || ''
}

const getApprovalStatusType = (status: string) => {
  const map: Record<string, any> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'danger',
    WITHDRAWN: 'info',
    CANCELLED: 'info'
  }
  return map[status] || ''
}

const handleEditProject = () => {
  ElMessage.info('编辑项目功能待实现')
}

const handleAddMember = () => {
  ElMessage.info('添加成员功能待实现')
}

const handleRemoveMember = async (userId: string) => {
  try {
    await ElMessageBox.confirm(`确定移除该成员吗？`, '移除确认', {
      confirmButtonText: '移除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await removeProjectMemberApi(projectId, userId)
    ElMessage.success('成员已移除')
    fetchWorkbench()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleGenerateChecklist = async () => {
  if (!templateId.value.trim()) {
    ElMessage.warning('请输入模板 ID')
    return
  }
  generating.value = true
  try {
    await generateProjectChecklistApi(projectId, templateId.value.trim())
    ElMessage.success('清单已生成')
    fetchWorkbench()
  } catch (error) {
    console.error(error)
  } finally {
    generating.value = false
  }
}

const handleAssignOwner = (_row: ProjectWorkbenchChecklistItem) => {
  ElMessage.info('分配负责人功能待实现')
}

const handleBindDocument = (_row: ProjectWorkbenchChecklistItem) => {
  ElMessage.info('绑定资料功能待实现')
}

const handleSubmitApproval = (_row: ProjectWorkbenchChecklistItem) => {
  ElMessage.info('提交审批功能待实现')
}

const handleViewFolder = () => {
  if (workbench.value?.basicInfo?.id) {
    router.push('/folders')
  }
}

const handleViewDocument = (documentId: string) => {
  ElMessage.info(`查看文档: ${documentId}`)
}

const handleViewApproval = (instanceId: string) => {
  ElMessage.info(`查看审批详情: ${instanceId}`)
}

const handleViewArchive = (archiveId: string) => {
  ElMessage.info(`查看归档快照: ${archiveId}`)
}

onMounted(() => {
  fetchWorkbench()
})
</script>

<style scoped>
.project-workbench-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-card {
  border-radius: 8px;
}

.summary-header {
  margin-bottom: 20px;
}

.summary-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.summary-title h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--bd-color-ink);
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  padding: 16px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 8px;
  background: #f8fafc;
  transition: all 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-card.highlight {
  background: linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%);
  border-color: #3b82f6;
}

.stat-card.warning {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-color: #f59e0b;
}

.stat-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--bd-color-muted);
  margin-bottom: 8px;
}

.stat-value {
  font-size: 20px;
  font-weight: 800;
  color: var(--bd-color-ink);
}

.risk-alerts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.workbench-tabs {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 700;
  color: var(--bd-color-ink);
}

.overview-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.overview-section h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--bd-color-ink);
}

.text-danger {
  color: #f56c6c;
  font-weight: 700;
}

@media (max-width: 768px) {
  .summary-stats {
    grid-template-columns: 1fr;
  }
}
</style>
