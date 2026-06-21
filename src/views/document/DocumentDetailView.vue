<template>
  <div class="document-detail-view">
    <!-- 顶部面包屑导航 -->
    <el-breadcrumb separator="/" class="breadcrumb">
      <el-breadcrumb-item :to="{ path: '/folder' }">文件夹</el-breadcrumb-item>
      <el-breadcrumb-item v-if="documentData">{{ documentData.name }}</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>

    <!-- 文档详情内容 -->
    <div v-else-if="documentData" class="detail-content">
      <!-- 文档头部信息卡片 -->
      <el-card class="header-card" shadow="never">
        <div class="header-content">
          <div class="header-left">
            <h1 class="document-title">{{ documentData.name }}</h1>
            <div class="meta-info">
              <el-tag :type="getStatusType(documentData.documentStatus)" size="small">
                {{ getStatusLabel(documentData.documentStatus) }}
              </el-tag>
              <span class="meta-item">
                <el-icon><Document /></el-icon>
                {{ formatFileSize(documentData.currentVersion?.size || 0) }}
              </span>
              <span class="meta-item">
                <el-icon><Calendar /></el-icon>
                {{ formatDate(documentData.createdAt) }}
              </span>
              <span class="meta-item">
                <el-icon><User /></el-icon>
                创建人ID: {{ documentData.ownerUserId }}
              </span>
            </div>
          </div>
          <div class="header-actions">
            <el-button type="primary" @click="handleDownload">
              <el-icon><Download /></el-icon>
              下载
            </el-button>
            <el-button @click="handlePreview">
              <el-icon><View /></el-icon>
              预览
            </el-button>
            <el-dropdown @command="handleMoreAction" trigger="click">
              <el-button>
                更多操作
                <el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="edit">编辑元数据</el-dropdown-item>
                  <el-dropdown-item command="tags">管理标签</el-dropdown-item>
                  <el-dropdown-item command="approval">提交审批</el-dropdown-item>
                  <el-dropdown-item command="version">上传新版本</el-dropdown-item>
                  <el-dropdown-item command="void" divided>作废</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-card>

      <!-- 标签页内容 -->
      <el-card class="tabs-card" shadow="never">
        <el-tabs v-model="activeTab" type="border-card">
          <!-- 基本信息 -->
          <el-tab-pane label="基本信息" name="basic">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="文档编号">
                {{ documentData.documentNo || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="文档名称">
                {{ documentData.name }}
              </el-descriptions-item>
              <el-descriptions-item label="业务分类">
                {{ documentData.businessCategory || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="标书结构分类">
                {{ documentData.tenderStructureCategory || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="敏感等级">
                <el-tag size="small">{{ documentData.sensitiveLevel || '-' }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="来源类型">
                {{ documentData.sourceType || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="归属部门">
                部门ID: {{ documentData.ownerDeptId }}
              </el-descriptions-item>
              <el-descriptions-item label="当前版本">
                v{{ documentData.currentVersionNo }}
              </el-descriptions-item>
              <el-descriptions-item label="生效时间">
                {{ documentData.effectiveDate ? formatDate(documentData.effectiveDate) : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="失效时间">
                {{ documentData.expireDate ? formatDate(documentData.expireDate) : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="创建时间" :span="2">
                {{ formatDateTime(documentData.createdAt) }}
              </el-descriptions-item>
              <el-descriptions-item label="备注" :span="2">
                {{ documentData.remark || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>

          <!-- 版本历史 -->
          <el-tab-pane label="版本历史" name="versions">
            <el-table :data="versions" stripe>
              <el-table-column prop="versionNo" label="版本号" width="100" />
              <el-table-column prop="originalFilename" label="文件名" min-width="200" />
              <el-table-column prop="size" label="文件大小" width="120">
                <template #default="{ row }">
                  {{ formatFileSize(row.size) }}
                </template>
              </el-table-column>
              <el-table-column prop="mimeType" label="文件类型" width="150" />
              <el-table-column prop="uploadedAt" label="上传时间" width="180">
                <template #default="{ row }">
                  {{ formatDateTime(row.uploadedAt) }}
                </template>
              </el-table-column>
              <el-table-column prop="changeLog" label="变更说明" min-width="200" />
              <el-table-column label="操作" width="180" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" size="small" @click="handleDownloadVersion(row.versionNo)">
                    下载
                  </el-button>
                  <el-button link type="primary" size="small" @click="handlePreviewVersion(row.versionNo)">
                    预览
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

          <!-- 标签管理 -->
          <el-tab-pane label="标签" name="tags">
            <div class="tags-section">
              <div class="tags-display">
                <el-tag
                  v-for="tag in documentTags"
                  :key="tag.id"
                  closable
                  @close="handleRemoveTag(tag.id)"
                  class="tag-item"
                >
                  {{ tag.name }}
                </el-tag>
                <el-button size="small" @click="showTagDialog = true">
                  <el-icon><Plus /></el-icon>
                  添加标签
                </el-button>
              </div>
            </div>
          </el-tab-pane>

          <!-- 审批历史 -->
          <el-tab-pane label="审批历史" name="approvals">
            <el-timeline v-if="approvalHistory.length > 0">
              <el-timeline-item
                v-for="item in approvalHistory"
                :key="item.instanceId"
                :timestamp="formatDateTime(item.submittedAt)"
                placement="top"
              >
                <el-card shadow="hover">
                  <div class="approval-item">
                    <div class="approval-header">
                      <el-tag :type="getApprovalStatusType(item.instanceStatus)" size="small">
                        {{ item.instanceStatus }}
                      </el-tag>
                      <span class="approval-definition">{{ item.definitionName }}</span>
                    </div>
                    <div class="approval-content">
                      <p><strong>提交人:</strong> 用户ID {{ item.submitterUserId }}</p>
                      <p v-if="item.submitComment"><strong>提交说明:</strong> {{ item.submitComment }}</p>
                      <p><strong>完成时间:</strong> {{ item.completedAt ? formatDateTime(item.completedAt) : '审批中' }}</p>
                    </div>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
            <el-empty v-else description="暂无审批记录" />
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>

    <!-- 标签管理对话框 -->
    <el-dialog v-model="showTagDialog" title="管理标签" width="500px">
      <el-select
        v-model="selectedTags"
        multiple
        filterable
        allow-create
        placeholder="选择或创建标签"
        style="width: 100%"
      >
        <el-option
          v-for="tag in allTags"
          :key="tag.id"
          :label="tag.name"
          :value="tag.id"
        />
      </el-select>
      <template #footer>
        <el-button @click="showTagDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTags">保存</el-button>
      </template>
    </el-dialog>

    <!-- 元数据编辑对话框 -->
    <el-dialog v-model="showMetadataDialog" title="编辑元数据" width="600px">
      <el-form :model="metadataForm" label-width="120px">
        <el-form-item label="业务分类">
          <el-input v-model="metadataForm.businessCategory" />
        </el-form-item>
        <el-form-item label="标书结构分类">
          <el-input v-model="metadataForm.tenderStructureCategory" />
        </el-form-item>
        <el-form-item label="敏感等级">
          <el-select v-model="metadataForm.sensitiveLevel" style="width: 100%">
            <el-option label="公开" value="PUBLIC" />
            <el-option label="内部" value="INTERNAL" />
            <el-option label="机密" value="CONFIDENTIAL" />
          </el-select>
        </el-form-item>
        <el-form-item label="生效时间">
          <el-date-picker v-model="metadataForm.effectiveDate" type="datetime" style="width: 100%" />
        </el-form-item>
        <el-form-item label="失效时间">
          <el-date-picker v-model="metadataForm.expireDate" type="datetime" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="metadataForm.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showMetadataDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSaveMetadata">保存</el-button>
      </template>
    </el-dialog>

    <!-- 上传新版本对话框 -->
    <el-dialog v-model="showUploadDialog" title="上传新版本" width="500px">
      <el-form :model="uploadForm" label-width="100px">
        <el-form-item label="选择文件">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="1"
            :on-change="handleFileChange"
            :file-list="uploadForm.fileList"
          >
            <el-button>选择文件</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="变更说明">
          <el-input v-model="uploadForm.changeLog" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showUploadDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUploadVersion" :loading="uploading">上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Calendar,
  User,
  Download,
  View,
  ArrowDown,
  Plus
} from '@element-plus/icons-vue'
import {
  getDocumentDetail,
  getVersionList,
  downloadDocument,
  downloadVersion,
  previewDocument,
  previewVersion,
  updateDocumentMetadata,
  submitDocumentApproval,
  voidDocument,
  uploadVersion,
  getDocumentApprovalHistory
} from '@/api/document'
import { getTagsApi, getDocumentTagsApi, bindDocumentTagsApi, createTagApi } from '@/api/tag'
import type { DocumentDetail, DocumentVersion } from '@/types/document'
import type { Tag } from '@/types/tag'
import type { ApprovalHistoryItem } from '@/types/approval'

const route = useRoute()

const documentId = route.params.id as string

const loading = ref(true)
const documentData = ref<DocumentDetail | null>(null)
const versions = ref<DocumentVersion[]>([])
const documentTags = ref<Tag[]>([])
const allTags = ref<Tag[]>([])
const approvalHistory = ref<ApprovalHistoryItem[]>([])
const activeTab = ref('basic')

const showTagDialog = ref(false)
const showMetadataDialog = ref(false)
const showUploadDialog = ref(false)
const uploading = ref(false)

const selectedTags = ref<string[]>([])

const metadataForm = reactive({
  businessCategory: '',
  tenderStructureCategory: '',
  sensitiveLevel: '',
  effectiveDate: '',
  expireDate: '',
  remark: ''
})

const uploadForm = reactive({
  fileList: [] as any[],
  changeLog: ''
})

const fetchData = async () => {
  try {
    loading.value = true
    const [docData, versionsData, tagsData, allTagsData, approvalData] = await Promise.all([
      getDocumentDetail(documentId),
      getVersionList(documentId),
      getDocumentTagsApi(documentId),
      getTagsApi(),
      getDocumentApprovalHistory(documentId).catch(() => [])
    ])

    documentData.value = docData
    versions.value = versionsData
    documentTags.value = tagsData
    allTags.value = allTagsData
    approvalHistory.value = approvalData

    // 初始化元数据表单
    Object.assign(metadataForm, {
      businessCategory: docData.businessCategory || '',
      tenderStructureCategory: docData.tenderStructureCategory || '',
      sensitiveLevel: docData.sensitiveLevel || '',
      effectiveDate: docData.effectiveDate || '',
      expireDate: docData.expireDate || '',
      remark: docData.remark || ''
    })
  } catch (error) {
    ElMessage.error('加载文档详情失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleDownload = async () => {
  try {
    const blob = await downloadDocument(documentId)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = documentData.value?.name || 'document'
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
    console.error(error)
  }
}

const handlePreview = async () => {
  try {
    const blob = await previewDocument(documentId)
    const url = window.URL.createObjectURL(blob)
    window.open(url, '_blank')
  } catch (error) {
    ElMessage.error('预览失败')
    console.error(error)
  }
}

const handleDownloadVersion = async (versionNo: number) => {
  try {
    const blob = await downloadVersion(documentId, versionNo)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${documentData.value?.name}_v${versionNo}` || 'document'
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
    console.error(error)
  }
}

const handlePreviewVersion = async (versionNo: number) => {
  try {
    const blob = await previewVersion(documentId, versionNo)
    const url = window.URL.createObjectURL(blob)
    window.open(url, '_blank')
  } catch (error) {
    ElMessage.error('预览失败')
    console.error(error)
  }
}

const handleMoreAction = (command: string) => {
  switch (command) {
    case 'edit':
      showMetadataDialog.value = true
      break
    case 'tags':
      selectedTags.value = documentTags.value.map(t => t.id)
      showTagDialog.value = true
      break
    case 'approval':
      handleSubmitApproval()
      break
    case 'version':
      showUploadDialog.value = true
      break
    case 'void':
      handleVoid()
      break
  }
}

const handleSaveMetadata = async () => {
  try {
    await updateDocumentMetadata(documentId, metadataForm)
    ElMessage.success('元数据更新成功')
    showMetadataDialog.value = false
    await fetchData()
  } catch (error) {
    ElMessage.error('元数据更新失败')
    console.error(error)
  }
}

const handleSaveTags = async () => {
  try {
    // 处理新创建的标签
    const newTags = selectedTags.value.filter(t => !allTags.value.find(tag => tag.id === t))
    for (const tagName of newTags) {
      const newTag = await createTagApi({ name: tagName })
      allTags.value.push(newTag)
      selectedTags.value = selectedTags.value.map(t => t === tagName ? newTag.id : t)
    }

    await bindDocumentTagsApi(documentId, { tagIds: selectedTags.value })
    ElMessage.success('标签更新成功')
    showTagDialog.value = false
    documentTags.value = allTags.value.filter(t => selectedTags.value.includes(t.id))
  } catch (error) {
    ElMessage.error('标签更新失败')
    console.error(error)
  }
}

const handleRemoveTag = async (tagId: string) => {
  try {
    const newTags = documentTags.value.filter(t => t.id !== tagId).map(t => t.id)
    await bindDocumentTagsApi(documentId, { tagIds: newTags })
    documentTags.value = documentTags.value.filter(t => t.id !== tagId)
    ElMessage.success('标签移除成功')
  } catch (error) {
    ElMessage.error('标签移除失败')
    console.error(error)
  }
}

const handleSubmitApproval = async () => {
  try {
    await ElMessageBox.confirm('确认提交审批？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await submitDocumentApproval(documentId)
    ElMessage.success('审批提交成功')
    await fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('审批提交失败')
      console.error(error)
    }
  }
}

const handleVoid = async () => {
  try {
    const { value } = await ElMessageBox.prompt('请输入作废原因', '作废文档', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputType: 'textarea'
    })

    await voidDocument(documentId, value)
    ElMessage.success('文档已作废')
    await fetchData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('文档作废失败')
      console.error(error)
    }
  }
}

const handleFileChange = (file: any) => {
  uploadForm.fileList = [file]
}

const handleUploadVersion = async () => {
  if (uploadForm.fileList.length === 0) {
    ElMessage.warning('请选择文件')
    return
  }

  try {
    uploading.value = true
    const formData = new FormData()
    formData.append('file', uploadForm.fileList[0].raw)
    if (uploadForm.changeLog) {
      formData.append('changeLog', uploadForm.changeLog)
    }

    await uploadVersion(documentId, formData)
    ElMessage.success('新版本上传成功')
    showUploadDialog.value = false
    uploadForm.fileList = []
    uploadForm.changeLog = ''
    await fetchData()
  } catch (error) {
    ElMessage.error('版本上传失败')
    console.error(error)
  } finally {
    uploading.value = false
  }
}

const getStatusType = (status?: string) => {
  const map: Record<string, any> = {
    PENDING: '',
    APPROVED: 'success',
    REJECTED: 'danger',
    VOID: 'info'
  }
  return status ? (map[status] || '') : ''
}

const getStatusLabel = (status?: string) => {
  const map: Record<string, string> = {
    PENDING: '待提交',
    APPROVED: '已审批',
    REJECTED: '已驳回',
    VOID: '已作废'
  }
  return status ? (map[status] || status) : ''
}

const getApprovalStatusType = (status?: string) => {
  const map: Record<string, any> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'danger',
    WITHDRAWN: 'info',
    TERMINATED: 'info'
  }
  return status ? (map[status] || '') : ''
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const formatDate = (date: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date?: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.document-detail-view {
  padding: 20px;
  background: #f7f8fa;
  min-height: calc(100vh - 60px);

  .breadcrumb {
    margin-bottom: 20px;
    padding: 12px 0;
  }

  .loading-container {
    background: white;
    padding: 40px;
    border-radius: 12px;
  }

  .detail-content {
    .header-card {
      margin-bottom: 20px;
      border-radius: 12px;

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;

        .header-left {
          flex: 1;

          .document-title {
            font-size: 24px;
            font-weight: 600;
            color: #1f2937;
            margin: 0 0 12px 0;
          }

          .meta-info {
            display: flex;
            align-items: center;
            gap: 16px;
            color: #6b7280;
            font-size: 14px;

            .meta-item {
              display: flex;
              align-items: center;
              gap: 4px;
            }
          }
        }

        .header-actions {
          display: flex;
          gap: 12px;
        }
      }
    }

    .tabs-card {
      border-radius: 12px;

      :deep(.el-tabs--border-card) {
        border: none;
        box-shadow: none;
      }

      :deep(.el-tabs__header) {
        background: #f7f8fa;
        border-bottom: 2px solid #e5e8eb;
      }

      :deep(.el-tabs__item) {
        color: #6b7280;
        font-weight: 500;
        transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);

        &:hover {
          color: #5b7c99;
        }

        &.is-active {
          color: #5b7c99;
        }
      }

      :deep(.el-tabs__content) {
        padding: 20px;
      }
    }

    .tags-section {
      .tags-display {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;

        .tag-item {
          margin: 0;
        }
      }
    }

    .approval-item {
      .approval-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;

        .approval-definition {
          font-weight: 600;
          color: #1f2937;
        }
      }

      .approval-content {
        p {
          margin: 8px 0;
          color: #6b7280;
          font-size: 14px;
        }
      }
    }
  }

  :deep(.el-descriptions) {
    .el-descriptions__label {
      background: #f7f8fa;
      font-weight: 500;
    }
  }

  :deep(.el-table) {
    .el-button {
      padding: 0;
    }
  }
}
</style>
