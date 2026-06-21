<template>
  <el-dialog
    v-model="visible"
    title="版本管理"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="loading" class="version-dialog">
      <!-- 文档信息 -->
      <el-descriptions :column="2" border class="document-info">
        <el-descriptions-item label="文档名称">{{ documentName }}</el-descriptions-item>
        <el-descriptions-item label="当前版本">v{{ currentVersionNo }}</el-descriptions-item>
      </el-descriptions>

      <!-- 上传新版本 -->
      <div class="upload-section">
        <el-button type="primary" :icon="Upload" @click="showUploadForm = !showUploadForm">
          {{ showUploadForm ? '取消上传' : '上传新版本' }}
        </el-button>
      </div>

      <!-- 上传表单 -->
      <el-collapse-transition>
        <el-card v-if="showUploadForm" shadow="never" class="upload-card">
          <el-form :model="uploadForm" label-width="80px">
            <el-form-item label="选择文件" required>
              <el-upload
                ref="uploadRef"
                :auto-upload="false"
                :limit="1"
                :on-change="handleFileChange"
                :on-exceed="handleExceed"
                drag
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">
                  拖拽文件到此处或<em>点击上传</em>
                </div>
                <template #tip>
                  <div class="el-upload__tip">
                    单个文件不超过 50MB
                  </div>
                </template>
              </el-upload>
            </el-form-item>
            <el-form-item label="变更说明">
              <el-input
                v-model="uploadForm.changeLog"
                type="textarea"
                :rows="3"
                placeholder="请描述本次版本的变更内容"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="uploading" @click="handleUploadVersion">
                {{ uploading ? `上传中 ${uploadProgress}%` : '确定上传' }}
              </el-button>
              <el-button @click="showUploadForm = false">取消</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-collapse-transition>

      <!-- 版本列表 -->
      <div class="version-list">
        <el-timeline>
          <el-timeline-item
            v-for="version in versionList"
            :key="version.versionNo"
            :timestamp="formatDate(version.uploadedAt)"
            placement="top"
          >
            <el-card shadow="hover">
              <div class="version-header">
                <div class="version-info">
                  <el-tag :type="version.versionNo === currentVersionNo ? 'success' : 'info'" size="large">
                    v{{ version.versionNo }}
                    <span v-if="version.versionNo === currentVersionNo"> (当前版本)</span>
                  </el-tag>
                  <span class="version-meta">
                    {{ formatFileSize(version.size) }} · {{ version.originalFilename }}
                  </span>
                </div>
                <div class="version-actions">
                  <el-button
                    link
                    type="primary"
                    :icon="Download"
                    @click="handleDownloadVersion(version)"
                  >
                    下载
                  </el-button>
                </div>
              </div>
              <div v-if="version.changeLog" class="version-changelog">
                <el-text type="info">变更说明：</el-text>
                <el-text>{{ version.changeLog }}</el-text>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>

        <!-- 空状态 -->
        <el-empty v-if="!loading && versionList.length === 0" description="暂无版本记录" />
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { UploadInstance, UploadFile } from 'element-plus'
import { Upload, UploadFilled, Download } from '@element-plus/icons-vue'
import { getVersionList, uploadVersion, downloadVersion } from '@/api/document'
import type { DocumentVersion } from '@/types/document'
import { formatFileSize, parseFilenameFromHeader, downloadBlob } from '@/utils/file'
import { formatDate } from '@/utils/format'

interface Props {
  modelValue: boolean
  documentId: string
  documentName: string
  currentVersionNo: number
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'refresh'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(props.modelValue)
const loading = ref(false)
const versionList = ref<DocumentVersion[]>([])
const showUploadForm = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const uploadRef = ref<UploadInstance>()

const uploadForm = ref({
  file: null as File | null,
  changeLog: ''
})

// 监听 modelValue 变化
watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val) {
      fetchVersionList()
    }
  }
)

// 监听 visible 变化
watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 获取版本列表
const fetchVersionList = async () => {
  loading.value = true
  try {
    versionList.value = await getVersionList(props.documentId)
  } catch (error) {
    ElMessage.error('获取版本列表失败')
  } finally {
    loading.value = false
  }
}

// 文件选择
const handleFileChange = (file: UploadFile) => {
  if (file.raw) {
    const maxSize = 50 * 1024 * 1024 // 50MB
    if (file.raw.size > maxSize) {
      ElMessage.error('文件大小不能超过 50MB')
      uploadRef.value?.clearFiles()
      return
    }
    uploadForm.value.file = file.raw
  }
}

// 文件超出限制
const handleExceed = () => {
  ElMessage.warning('只能上传一个文件')
}

// 上传新版本
const handleUploadVersion = async () => {
  if (!uploadForm.value.file) {
    ElMessage.warning('请选择文件')
    return
  }

  const formData = new FormData()
  formData.append('file', uploadForm.value.file)
  if (uploadForm.value.changeLog) {
    formData.append('changeLog', uploadForm.value.changeLog)
  }

  uploading.value = true
  uploadProgress.value = 0

  try {
    await uploadVersion(props.documentId, formData)
    ElMessage.success('上传成功')
    showUploadForm.value = false
    uploadForm.value.file = null
    uploadForm.value.changeLog = ''
    uploadRef.value?.clearFiles()
    fetchVersionList()
    emit('refresh')
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
    uploadProgress.value = 0
  }
}

// 下载指定版本
const handleDownloadVersion = async (version: DocumentVersion) => {
  try {
    ElMessage.info('正在下载...')
    const response: any = await downloadVersion(props.documentId, version.versionNo)
    const filename = parseFilenameFromHeader(response.headers?.['content-disposition']) || version.originalFilename
    downloadBlob(response.data, filename)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

// 关闭对话框
const handleClose = () => {
  showUploadForm.value = false
  uploadForm.value.file = null
  uploadForm.value.changeLog = ''
  uploadRef.value?.clearFiles()
}
</script>

<style scoped>
.version-dialog {
  min-height: 400px;
}

.document-info {
  margin-bottom: 20px;
}

.upload-section {
  margin-bottom: 16px;
}

.upload-card {
  margin-bottom: 20px;
}

.version-list {
  margin-top: 20px;
}

.version-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.version-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.version-meta {
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.version-actions {
  display: flex;
  gap: 8px;
}

.version-changelog {
  padding: 12px;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

:deep(.el-timeline-item__timestamp) {
  color: var(--el-text-color-regular);
  font-size: 13px;
}
</style>
