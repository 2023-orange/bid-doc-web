<template>
  <div class="document-list-view">
    <!-- 左侧文件夹树 -->
    <div class="folder-tree-panel">
      <el-card shadow="never" :body-style="{ padding: '12px' }">
        <template #header>
          <div class="card-header">
            <el-icon><Folder /></el-icon>
            <span>文件夹</span>
          </div>
        </template>
        <el-tree
          ref="treeRef"
          :data="treeData"
          :props="treeProps"
          :load="loadNode"
          lazy
          node-key="id"
          highlight-current
          @node-click="handleNodeClick"
        >
          <template #default="{ node }">
            <span class="tree-node">
              <el-icon><Folder /></el-icon>
              <span>{{ node.label }}</span>
            </span>
          </template>
        </el-tree>
      </el-card>
    </div>

    <!-- 右侧文档列表 -->
    <div class="document-list-panel">
      <el-card shadow="never">
        <template #header>
          <div class="document-header">
            <div class="document-toolbar__title">
              <span>文档管理</span>
              <small v-if="isSearchMode">搜索结果: "{{ searchKeyword }}"</small>
              <small v-else-if="currentFolder">{{ currentFolder.name }}</small>
            </div>
            <div class="document-toolbar__actions">
              <el-input
                v-model="searchKeyword"
                class="document-search"
                placeholder="搜索文档..."
                :prefix-icon="Search"
                clearable
                @input="handleSearch"
                @clear="handleSearch"
              />
              <el-button :icon="Filter" @click="filterDrawerVisible = true">
                高级筛选
              </el-button>
              <el-button type="primary" :icon="Upload" @click="handleUploadClick" :disabled="!currentFolderId">
                上传文档
              </el-button>
            </div>
          </div>
        </template>

        <!-- 工具栏 -->
        <div class="toolbar">
          <div class="toolbar-left">
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button value="list">
                <el-icon><List /></el-icon>
                列表
              </el-radio-button>
              <el-radio-button value="grid">
                <el-icon><Grid /></el-icon>
                网格
              </el-radio-button>
            </el-radio-group>
          </div>
          <div class="toolbar-right">
            <el-select v-model="sortBy" size="small" style="width: 120px; margin-right: 8px">
              <el-option label="创建时间" value="createdAt" />
              <el-option label="文件名" value="name" />
              <el-option label="文件大小" value="size" />
            </el-select>
            <el-select v-model="sortOrder" size="small" style="width: 100px">
              <el-option label="降序" value="desc" />
              <el-option label="升序" value="asc" />
            </el-select>
          </div>
        </div>

        <!-- 文档列表 -->
        <div v-loading="loading" class="document-content">
          <!-- 空状态 -->
          <el-empty v-if="!loading && documentList.length === 0" description="暂无文档">
            <el-button v-if="currentFolderId" type="primary" :icon="Upload" @click="handleUploadClick">
              上传第一个文档
            </el-button>
            <div v-else class="empty-tip">
              请先选择左侧文件夹
            </div>
          </el-empty>

          <!-- 列表视图 -->
          <el-table v-else-if="viewMode === 'list'" :data="documentList" stripe>
            <el-table-column label="文档名称" min-width="300">
              <template #default="{ row }">
                <div class="document-name">
                  <el-icon :size="20" :color="getMimeTypeIconColor(row.latestMime)">
                    <component :is="getMimeTypeIcon(row.latestMime)" />
                  </el-icon>
                  <span class="name-text">{{ row.name }}</span>
                  <el-tag size="small" type="info">v{{ row.currentVersionNo }}</el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="文件大小" width="120">
              <template #default="{ row }">
                {{ formatFileSize(row.latestSize) }}
              </template>
            </el-table-column>
            <el-table-column label="上传时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" :icon="View" @click="handlePreview(row)">
                  预览
                </el-button>
                <el-button link type="primary" :icon="Download" @click="handleDownload(row)">
                  下载
                </el-button>
                <el-dropdown trigger="click" @command="(command: string) => handleDocumentAction(command, row)">
                  <el-button link type="primary" :icon="MoreFilled">更多</el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="versions" :icon="Clock">版本</el-dropdown-item>
                      <el-dropdown-item command="metadata" :icon="Edit">元数据</el-dropdown-item>
                      <el-dropdown-item command="tags" :icon="CollectionTag">标签</el-dropdown-item>
                      <el-dropdown-item command="useGrants" :icon="Key">使用授权</el-dropdown-item>
                      <el-dropdown-item command="approval" :icon="Promotion">提交审批</el-dropdown-item>
                      <el-dropdown-item command="void" :icon="CircleClose">作废</el-dropdown-item>
                      <el-dropdown-item command="restore" :icon="RefreshRight">恢复</el-dropdown-item>
                      <el-dropdown-item command="delete" :icon="Delete" divided>删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>

          <!-- 网格视图 -->
          <div v-else class="document-grid">
            <div v-for="doc in documentList" :key="doc.id" class="document-card">
              <el-card shadow="hover" :body-style="{ padding: '16px' }">
                <div class="card-icon">
                  <el-icon :size="48" :color="getMimeTypeIconColor(doc.latestMime)">
                    <component :is="getMimeTypeIcon(doc.latestMime)" />
                  </el-icon>
                </div>
                <div class="card-name" :title="doc.name">{{ doc.name }}</div>
                <div class="card-meta">
                  <span>{{ formatFileSize(doc.latestSize) }}</span>
                  <el-tag size="small" type="info">v{{ doc.currentVersionNo }}</el-tag>
                </div>
                <div class="card-actions">
                  <el-button link type="primary" :icon="View" @click="handlePreview(doc)">
                    预览
                  </el-button>
                  <el-button link type="primary" :icon="Download" @click="handleDownload(doc)">
                    下载
                  </el-button>
                  <el-button link type="primary" :icon="Clock" @click="handleVersions(doc)">
                    版本
                  </el-button>
                  <el-dropdown trigger="click" @command="(command: string) => handleDocumentAction(command, doc)">
                    <el-button link type="primary" :icon="MoreFilled">更多</el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="metadata" :icon="Edit">元数据</el-dropdown-item>
                        <el-dropdown-item command="tags" :icon="CollectionTag">标签</el-dropdown-item>
                      <el-dropdown-item command="useGrants" :icon="Key">使用授权</el-dropdown-item>
                        <el-dropdown-item command="approval" :icon="Promotion">审批</el-dropdown-item>
                        <el-dropdown-item command="void" :icon="CircleClose">作废</el-dropdown-item>
                        <el-dropdown-item command="restore" :icon="RefreshRight">恢复</el-dropdown-item>
                        <el-dropdown-item command="delete" :icon="Delete" divided>删除</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </el-card>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div v-if="pagination.total > 0" class="pagination">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="fetchDocuments"
            @size-change="fetchDocuments"
          />
        </div>
      </el-card>
    </div>

    <!-- 上传对话框 -->
    <el-dialog v-model="uploadDialogVisible" title="上传文档" width="500px">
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
                支持 PDF、Word、Excel、PPT、图片等格式，单个文件不超过 50MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="文档名称">
          <el-input v-model="uploadForm.name" placeholder="留空则使用原文件名" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="uploadForm.remark" type="textarea" :rows="3" placeholder="可选" />
        </el-form-item>
        <el-form-item label="变更说明">
          <el-input v-model="uploadForm.changeLog" type="textarea" :rows="2" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploading" @click="handleUploadSubmit">
          {{ uploading ? `上传中 ${uploadProgress}%` : '确定上传' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 版本管理对话框 -->
    <DocumentVersionDialog
      v-model="versionDialogVisible"
      :document-id="selectedDocument?.id || ''"
      :document-name="selectedDocument?.name || ''"
      :current-version-no="selectedDocument?.currentVersionNo || 1"
      @refresh="fetchDocuments"
    />

    <el-drawer v-model="filterDrawerVisible" title="高级筛选" size="420px">
      <el-form label-position="top">
        <el-form-item label="资料编号">
          <el-input v-model="advancedFilters.documentNo" clearable placeholder="输入资料编号" />
        </el-form-item>
        <el-form-item label="资料状态">
          <el-select v-model="advancedFilters.documentStatus" clearable filterable allow-create default-first-option placeholder="选择或输入状态">
            <el-option
              v-for="item in dictOptions.documentStatus"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="业务分类">
          <el-select v-model="advancedFilters.businessCategory" clearable filterable allow-create default-first-option placeholder="选择或输入分类">
            <el-option
              v-for="item in dictOptions.businessCategory"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="敏感等级">
          <el-select v-model="advancedFilters.sensitiveLevel" clearable filterable allow-create default-first-option placeholder="选择或输入等级">
            <el-option
              v-for="item in dictOptions.sensitiveLevel"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="归属部门 ID">
          <el-input v-model="advancedFilters.ownerDeptId" clearable placeholder="输入部门 ID" />
        </el-form-item>
        <el-form-item label="归属用户 ID">
          <el-input v-model="advancedFilters.ownerUserId" clearable placeholder="输入用户 ID" />
        </el-form-item>
        <el-form-item label="MIME 类型">
          <el-input v-model="advancedFilters.mimeType" clearable placeholder="如 application/pdf" />
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="createdRange"
            type="datetimerange"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DDTHH:mm:ss[Z]"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="标签">
          <el-select v-model="advancedFilters.tagIds" multiple clearable filterable placeholder="按标签过滤">
            <el-option v-for="tag in allTags" :key="tag.id" :label="tag.name" :value="tag.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="advancedFilters.expiredOnly">仅已过期资料</el-checkbox>
          <el-checkbox v-model="advancedFilters.favoriteFolderOnly">仅收藏文件夹内资料</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetAdvancedFilters">重置</el-button>
        <el-button type="primary" @click="applyAdvancedFilters">应用筛选</el-button>
      </template>
    </el-drawer>

    <el-dialog v-model="metadataDialogVisible" title="编辑资料元数据" width="620px">
      <el-form :model="metadataForm" label-position="top">
        <el-form-item label="资料名称">
          <el-input v-model="metadataForm.documentName" placeholder="资料名称" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="业务分类">
              <el-input v-model="metadataForm.businessCategory" placeholder="如 TECHNICAL" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标书结构分类">
              <el-input v-model="metadataForm.tenderStructureCategory" placeholder="如 技术标" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="敏感等级">
              <el-input v-model="metadataForm.sensitiveLevel" placeholder="如 INTERNAL" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="归属部门 ID">
              <el-input v-model="metadataForm.ownerDeptId" placeholder="部门 ID" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="来源类型">
              <el-input v-model="metadataForm.sourceType" placeholder="如 UPLOAD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存在有效期">
              <el-switch v-model="metadataForm.hasExpireDate" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="生效时间">
              <el-date-picker v-model="metadataForm.effectiveDate" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss[Z]" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="失效时间">
              <el-date-picker v-model="metadataForm.expireDate" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss[Z]" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="metadataForm.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="metadataDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="metadataSaving" @click="handleMetadataSubmit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="tagDialogVisible" title="文档标签" width="520px">
      <el-form label-position="top">
        <el-form-item label="已绑定标签">
          <el-select v-model="selectedTagIds" multiple filterable clearable placeholder="选择标签" style="width: 100%">
            <el-option v-for="tag in allTags" :key="tag.id" :label="tag.name" :value="tag.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="新建标签">
          <div class="inline-create">
            <el-input v-model="newTagName" placeholder="标签名称" />
            <el-button :icon="Plus" @click="handleCreateTag">新建</el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="tagDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="tagSaving" @click="handleSaveDocumentTags">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="useGrantDialogVisible" :title="`使用授权 - ${selectedDocument?.name || ''}`" width="880px">
      <div class="grant-console">
        <el-form :model="useGrantForm" label-position="top" class="grant-form">
          <el-row :gutter="12">
            <el-col :span="6">
              <el-form-item label="版本号">
                <el-input-number v-model="useGrantForm.versionNo" :min="1" :disabled="useGrantSaving" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="被授权用户 ID" required>
                <el-input v-model="useGrantForm.granteeId" :disabled="useGrantSaving" placeholder="请输入用户 ID" />
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="关联项目 ID">
                <el-input v-model="useGrantForm.projectId" :disabled="useGrantSaving" placeholder="可选" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="12">
            <el-col :span="8">
              <el-form-item label="授权类型">
                <el-input v-model="useGrantForm.grantType" :disabled="useGrantSaving" placeholder="USE" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="使用场景">
                <el-input v-model="useGrantForm.scenario" :disabled="useGrantSaving" placeholder="如 CHECKLIST_BIND" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="审批实例 ID">
                <el-input v-model="useGrantForm.approvalInstanceId" :disabled="useGrantSaving" placeholder="可选" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="12">
            <el-col :span="12">
              <el-form-item label="生效时间">
                <el-date-picker v-model="useGrantForm.validFrom" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss[Z]" :disabled="useGrantSaving" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="失效时间">
                <el-date-picker v-model="useGrantForm.validUntil" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss[Z]" :disabled="useGrantSaving" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="授权原因">
            <el-input v-model="useGrantForm.reason" type="textarea" :rows="2" :disabled="useGrantSaving" placeholder="说明授权用途" />
          </el-form-item>
          <div class="grant-form-actions">
            <el-button :icon="RefreshRight" :loading="useGrantLoading" @click="fetchUseGrants">刷新</el-button>
            <el-button type="primary" :icon="Key" :loading="useGrantSaving" :disabled="!useGrantForm.granteeId.trim()" @click="handleCreateUseGrant">
              新增授权
            </el-button>
          </div>
        </el-form>

        <el-table :data="useGrantList" v-loading="useGrantLoading" border stripe height="280" empty-text="暂无使用授权">
          <el-table-column label="版本" prop="versionNo" width="80" />
          <el-table-column label="被授权人" prop="granteeId" min-width="150" show-overflow-tooltip />
          <el-table-column label="项目 ID" prop="projectId" min-width="150" show-overflow-tooltip />
          <el-table-column label="场景" prop="scenario" min-width="130" show-overflow-tooltip />
          <el-table-column label="状态" width="110">
            <template #default="{ row }">
              <el-tag :type="useGrantStatusType(row.status)" effect="plain">{{ row.status || 'UNKNOWN' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="有效期" min-width="250">
            <template #default="{ row }">
              <div class="grant-time">
                <span>{{ row.validFrom ? formatDate(row.validFrom) : '立即生效' }}</span>
                <span>{{ row.validUntil ? formatDate(row.validUntil) : '长期有效' }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="原因" prop="reason" min-width="160" show-overflow-tooltip />
          <el-table-column label="操作" width="90" fixed="right">
            <template #default="{ row }">
              <el-button link type="danger" :icon="Delete" @click="handleRevokeUseGrant(row.id)">撤销</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>

    <el-dialog v-model="previewDialogVisible" :title="previewTitle" width="80vw" top="5vh" @closed="closePreview">
      <div class="preview-frame">
        <iframe v-if="previewUrl" :src="previewUrl"></iframe>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadInstance, UploadFile } from 'element-plus'
import {
  Folder,
  Search,
  Upload,
  List,
  Grid,
  Download,
  Clock,
  Delete,
  UploadFilled,
  Filter,
  View,
  MoreFilled,
  Edit,
  CollectionTag,
  Promotion,
  CircleClose,
  RefreshRight,
  Plus,
  Key
} from '@element-plus/icons-vue'
import {
  getDocumentList,
  uploadDocument,
  deleteDocument,
  downloadDocument,
  searchDocuments,
  previewDocument,
  updateDocumentMetadata,
  submitDocumentApproval,
  voidDocument,
  restoreDocument,
  createDocumentUseGrant,
  getDocumentUseGrants,
  revokeDocumentUseGrant
} from '@/api/document'
import { getFolderChildren, getFolderTreeRoot } from '@/api/folder'
import { getAllDictsApi } from '@/api/dict'
import { bindDocumentTagsApi, createTagApi, getDocumentTagsApi, getTagsApi } from '@/api/tag'
import type { DictItem } from '@/types/dict'
import type { DocumentListItem, DocumentMetadataReq, DocumentSearchParams, DocumentUseGrant, DocumentUseGrantReq } from '@/types/document'
import type { FolderTreeNode } from '@/types/folder'
import type { Tag } from '@/types/tag'
import { formatFileSize, getMimeTypeIcon, parseFilenameFromHeader, downloadBlob } from '@/utils/file'
import { formatDate } from '@/utils/format'
import { debounce } from '@/utils/debounce'
import DocumentVersionDialog from '@/components/DocumentVersionDialog.vue'

const uploadRef = ref<UploadInstance>()

const treeData = ref<FolderTreeNode[]>([])
const treeProps = {
  label: 'name',
  children: 'children',
  isLeaf: (data: any) => !data.hasChildren
}

const currentFolderId = ref<string>('')
const currentFolder = ref<FolderTreeNode | null>(null)
const documentList = ref<DocumentListItem[]>([])
const loading = ref(false)
const searchKeyword = ref('')
const isSearchMode = ref(false)
const viewMode = ref<'list' | 'grid'>('list')
const sortBy = ref<'createdAt' | 'name' | 'size'>('createdAt')
const sortOrder = ref<'asc' | 'desc'>('desc')

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const uploadDialogVisible = ref(false)
const versionDialogVisible = ref(false)
const selectedDocument = ref<DocumentListItem | null>(null)
const uploading = ref(false)
const uploadProgress = ref(0)
const filterDrawerVisible = ref(false)
const metadataDialogVisible = ref(false)
const metadataSaving = ref(false)
const tagDialogVisible = ref(false)
const useGrantDialogVisible = ref(false)
const tagSaving = ref(false)
const useGrantLoading = ref(false)
const useGrantSaving = ref(false)
const useGrantList = ref<DocumentUseGrant[]>([])
const newTagName = ref('')
const allTags = ref<Tag[]>([])
const selectedTagIds = ref<string[]>([])
const previewDialogVisible = ref(false)
const previewTitle = ref('')
const previewUrl = ref('')
const createdRange = ref<[string, string] | null>(null)
const dictOptions = reactive<Record<string, DictItem[]>>({
  documentStatus: [],
  sensitiveLevel: [],
  businessCategory: []
})
const uploadForm = reactive({
  file: null as File | null,
  name: '',
  remark: '',
  changeLog: ''
})
const advancedFilters = reactive<DocumentSearchParams>({
  documentNo: '',
  documentStatus: '',
  businessCategory: '',
  sensitiveLevel: '',
  ownerDeptId: '',
  ownerUserId: '',
  mimeType: '',
  expiredOnly: false,
  favoriteFolderOnly: false,
  tagIds: []
})
const metadataForm = reactive<DocumentMetadataReq>({
  documentName: '',
  businessCategory: '',
  tenderStructureCategory: '',
  sensitiveLevel: '',
  ownerDeptId: '',
  sourceType: '',
  hasExpireDate: false,
  effectiveDate: '',
  expireDate: '',
  remark: ''
})
const useGrantForm = reactive<DocumentUseGrantReq>({
  versionNo: undefined,
  projectId: '',
  granteeId: '',
  approvalInstanceId: '',
  grantType: 'USE',
  scenario: '',
  validFrom: '',
  validUntil: '',
  reason: ''
})

const normalizeParams = <T extends Record<string, unknown>>(params: T): Partial<T> => {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0
      return value !== '' && value !== undefined && value !== null && value !== false
    })
  ) as Partial<T>
}

const loadDictionaries = async () => {
  try {
    const dicts = await getAllDictsApi()
    dictOptions.documentStatus = dicts.documentStatus || []
    dictOptions.sensitiveLevel = dicts.sensitiveLevel || []
    dictOptions.businessCategory = dicts.businessCategory || []
  } catch (error) {
    console.error(error)
  }
}

const loadTags = async () => {
  try {
    allTags.value = await getTagsApi()
  } catch (error) {
    console.error(error)
  }
}

// 加载根节点
const loadNode = async (node: any, resolve: any) => {
  if (node.level === 0) {
    const data = await getFolderTreeRoot()
    treeData.value = data
    resolve(data)
  } else {
    const data = await getFolderChildren(node.data.id)
    resolve(data)
  }
}

// 点击文件夹节点
const handleNodeClick = (data: FolderTreeNode) => {
  currentFolderId.value = data.id
  currentFolder.value = data
  pagination.page = 1
  searchKeyword.value = ''
  isSearchMode.value = false
  fetchDocuments()
}

// 获取文档列表
const fetchDocuments = async () => {
  if (!currentFolderId.value) return

  loading.value = true
  try {
    const result = await getDocumentList(currentFolderId.value, {
      page: pagination.page,
      size: pagination.size,
      sort: sortBy.value,
      order: sortOrder.value
    })
    documentList.value = result.list || result.records || []
    pagination.total = result.total
  } catch (error) {
    ElMessage.error('获取文档列表失败')
  } finally {
    loading.value = false
  }
}

// 刷新当前列表
const refreshList = () => {
  if (isSearchMode.value) {
    performSearch()
  } else {
    fetchDocuments()
  }
}

// 搜索文档（防抖）
const handleSearch = debounce(() => {
  if (searchKeyword.value.trim()) {
    isSearchMode.value = true
    pagination.page = 1
    performSearch()
  } else {
    isSearchMode.value = false
    if (currentFolderId.value) {
      fetchDocuments()
    }
  }
}, 300)

// 执行搜索
const performSearch = async () => {
  loading.value = true
  try {
    const [createdFrom, createdTo] = createdRange.value || []
    const result = await searchDocuments(normalizeParams({
      keyword: searchKeyword.value.trim(),
      folderId: currentFolderId.value || undefined,
      recursive: true,
      ...advancedFilters,
      createdFrom,
      createdTo,
      sortBy: sortBy.value,
      sortOrder: sortOrder.value,
      page: pagination.page,
      size: pagination.size
    }))
    documentList.value = result.list || result.records || []
    pagination.total = result.total
  } catch (error) {
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}

// 上传按钮点击
const handleUploadClick = () => {
  uploadDialogVisible.value = true
  uploadForm.file = null
  uploadForm.name = ''
  uploadForm.remark = ''
  uploadForm.changeLog = ''
  uploadRef.value?.clearFiles()
}

// 文件选择
const handleFileChange = (file: UploadFile) => {
  if (file.raw) {
    // 校验文件大小
    const maxSize = 50 * 1024 * 1024 // 50MB
    if (file.raw.size > maxSize) {
      ElMessage.error('文件大小不能超过 50MB')
      uploadRef.value?.clearFiles()
      return
    }
    uploadForm.file = file.raw
  }
}

// 文件超出限制
const handleExceed = () => {
  ElMessage.warning('只能上传一个文件')
}

// 提交上传
const handleUploadSubmit = async () => {
  if (!uploadForm.file) {
    ElMessage.warning('请选择文件')
    return
  }

  const formData = new FormData()
  formData.append('file', uploadForm.file)
  if (uploadForm.name) formData.append('name', uploadForm.name)
  if (uploadForm.remark) formData.append('remark', uploadForm.remark)
  if (uploadForm.changeLog) formData.append('changeLog', uploadForm.changeLog)

  uploading.value = true
  uploadProgress.value = 0

  try {
    await uploadDocument(currentFolderId.value, formData, (progressEvent) => {
      if (progressEvent.total) {
        uploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total)
      }
    })
    ElMessage.success('上传成功')
    uploadDialogVisible.value = false
    refreshList()
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
    uploadProgress.value = 0
  }
}

// 下载文档
const handleDownload = async (doc: DocumentListItem) => {
  try {
    ElMessage.info('正在下载...')
    const response: any = await downloadDocument(doc.id)
    const filename = parseFilenameFromHeader(response.headers?.['content-disposition']) || doc.name
    downloadBlob(response.data, filename)
    ElMessage.success('下载成功')
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

// 版本管理
const handleVersions = (doc: DocumentListItem) => {
  selectedDocument.value = doc
  versionDialogVisible.value = true
}

const handleDocumentAction = (command: string, doc: DocumentListItem) => {
  if (command === 'versions') handleVersions(doc)
  if (command === 'metadata') handleMetadata(doc)
  if (command === 'tags') handleTags(doc)
  if (command === 'useGrants') handleUseGrants(doc)
  if (command === 'approval') handleSubmitApproval(doc)
  if (command === 'void') handleVoid(doc)
  if (command === 'restore') handleRestore(doc)
  if (command === 'delete') handleDelete(doc)
}

const handleMetadata = (doc: DocumentListItem) => {
  selectedDocument.value = doc
  metadataForm.documentName = doc.name
  metadataForm.businessCategory = ''
  metadataForm.tenderStructureCategory = ''
  metadataForm.sensitiveLevel = ''
  metadataForm.ownerDeptId = ''
  metadataForm.sourceType = 'UPLOAD'
  metadataForm.hasExpireDate = false
  metadataForm.effectiveDate = ''
  metadataForm.expireDate = ''
  metadataForm.remark = ''
  metadataDialogVisible.value = true
}

const handleMetadataSubmit = async () => {
  if (!selectedDocument.value) return
  metadataSaving.value = true
  try {
    await updateDocumentMetadata(selectedDocument.value.id, normalizeParams(metadataForm))
    ElMessage.success('元数据已保存')
    metadataDialogVisible.value = false
    refreshList()
  } catch (error) {
    console.error(error)
  } finally {
    metadataSaving.value = false
  }
}

const handleTags = async (doc: DocumentListItem) => {
  selectedDocument.value = doc
  await loadTags()
  try {
    const tags = await getDocumentTagsApi(doc.id)
    selectedTagIds.value = tags.map(tag => tag.id)
  } catch (error) {
    selectedTagIds.value = []
    console.error(error)
  }
  tagDialogVisible.value = true
}

const handleCreateTag = async () => {
  const name = newTagName.value.trim()
  if (!name) {
    ElMessage.warning('请输入标签名称')
    return
  }
  try {
    const tag = await createTagApi({ name })
    allTags.value.push(tag)
    selectedTagIds.value.push(tag.id)
    newTagName.value = ''
    ElMessage.success('标签已创建')
  } catch (error) {
    console.error(error)
  }
}

const handleSaveDocumentTags = async () => {
  if (!selectedDocument.value) return
  tagSaving.value = true
  try {
    await bindDocumentTagsApi(selectedDocument.value.id, { tagIds: selectedTagIds.value })
    ElMessage.success('标签已保存')
    tagDialogVisible.value = false
  } catch (error) {
    console.error(error)
  } finally {
    tagSaving.value = false
  }
}

const resetUseGrantForm = (doc: DocumentListItem) => {
  useGrantForm.versionNo = doc.currentVersionNo
  useGrantForm.projectId = ''
  useGrantForm.granteeId = ''
  useGrantForm.approvalInstanceId = ''
  useGrantForm.grantType = 'USE'
  useGrantForm.scenario = ''
  useGrantForm.validFrom = ''
  useGrantForm.validUntil = ''
  useGrantForm.reason = ''
}

const fetchUseGrants = async () => {
  if (!selectedDocument.value) return
  useGrantLoading.value = true
  try {
    useGrantList.value = await getDocumentUseGrants(selectedDocument.value.id)
  } catch (error) {
    console.error(error)
  } finally {
    useGrantLoading.value = false
  }
}

const handleUseGrants = async (doc: DocumentListItem) => {
  selectedDocument.value = doc
  resetUseGrantForm(doc)
  useGrantDialogVisible.value = true
  await fetchUseGrants()
}

const useGrantStatusType = (status?: string) => {
  if (status === 'ACTIVE' || status === 'APPROVED') return 'success'
  if (status === 'REVOKED') return 'info'
  if (status === 'EXPIRED') return 'warning'
  return 'info'
}

const handleCreateUseGrant = async () => {
  if (!selectedDocument.value) return
  const granteeId = useGrantForm.granteeId.trim()
  if (!granteeId) {
    ElMessage.warning('请输入被授权用户 ID')
    return
  }
  useGrantSaving.value = true
  try {
    await createDocumentUseGrant(selectedDocument.value.id, normalizeParams({
      ...useGrantForm,
      granteeId,
      versionNo: useGrantForm.versionNo || undefined
    }) as DocumentUseGrantReq)
    ElMessage.success('使用授权已新增')
    resetUseGrantForm(selectedDocument.value)
    await fetchUseGrants()
  } catch (error) {
    console.error(error)
  } finally {
    useGrantSaving.value = false
  }
}

const handleRevokeUseGrant = async (grantId: string) => {
  if (!selectedDocument.value) return
  try {
    await ElMessageBox.confirm('确定撤销这条资料使用授权吗？撤销后将不再参与敏感访问校验。', '撤销授权', {
      confirmButtonText: '撤销',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await revokeDocumentUseGrant(selectedDocument.value.id, grantId)
    ElMessage.success('使用授权已撤销')
    await fetchUseGrants()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const handlePreview = async (doc: DocumentListItem) => {
  const mime = doc.latestMime || ''
  const previewable = mime.includes('pdf') || mime.startsWith('image/') || mime.startsWith('text/')
  if (!previewable) {
    ElMessage.info('该文件类型暂不支持在线预览，请下载查看')
    return
  }
  try {
    const response: any = await previewDocument(doc.id)
    closePreview()
    previewUrl.value = window.URL.createObjectURL(response.data)
    previewTitle.value = doc.name
    previewDialogVisible.value = true
  } catch (error) {
    ElMessage.error('预览失败')
  }
}

const closePreview = () => {
  if (previewUrl.value) {
    window.URL.revokeObjectURL(previewUrl.value)
  }
  previewUrl.value = ''
}

const handleSubmitApproval = async (doc: DocumentListItem) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入审批说明（可选）', '提交审批', {
      confirmButtonText: '提交',
      cancelButtonText: '取消',
      inputType: 'textarea'
    })
    await submitDocumentApproval(doc.id, { comment: value })
    ElMessage.success('已提交审批')
    refreshList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleVoid = async (doc: DocumentListItem) => {
  try {
    const { value } = await ElMessageBox.prompt(`请输入作废 "${doc.name}" 的原因`, '作废资料', {
      confirmButtonText: '作废',
      cancelButtonText: '取消',
      inputType: 'textarea'
    })
    await voidDocument(doc.id, value)
    ElMessage.success('资料已作废')
    refreshList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleRestore = async (doc: DocumentListItem) => {
  try {
    await ElMessageBox.confirm(`确定恢复资料 "${doc.name}" 吗？`, '恢复确认', {
      confirmButtonText: '恢复',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await restoreDocument(doc.id)
    ElMessage.success('资料已恢复')
    refreshList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 删除文档
const handleDelete = async (doc: DocumentListItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除文档"${doc.name}"吗？此操作将删除所有版本，且无法恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteDocument(doc.id)
    ElMessage.success('删除成功')
    refreshList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 获取 MIME 类型图标颜色
const getMimeTypeIconColor = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return '#67C23A'
  if (mimeType.includes('pdf')) return '#F56C6C'
  if (mimeType.includes('word')) return '#409EFF'
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return '#67C23A'
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return '#E6A23C'
  return '#909399'
}

const applyAdvancedFilters = () => {
  filterDrawerVisible.value = false
  isSearchMode.value = true
  pagination.page = 1
  performSearch()
}

const resetAdvancedFilters = () => {
  Object.assign(advancedFilters, {
    documentNo: '',
    documentStatus: '',
    businessCategory: '',
    sensitiveLevel: '',
    ownerDeptId: '',
    ownerUserId: '',
    mimeType: '',
    expiredOnly: false,
    favoriteFolderOnly: false,
    tagIds: []
  })
  createdRange.value = null
}

// 监听排序变化
watch([sortBy, sortOrder], () => {
  if (currentFolderId.value || isSearchMode.value) {
    pagination.page = 1
    refreshList()
  }
})

onMounted(() => {
  loadDictionaries()
  loadTags()
})
</script>

<style scoped>
.document-list-view {
  display: flex;
  gap: 18px;
  height: calc(100vh - 120px);
  min-width: 0;
}

.folder-tree-panel {
  width: 280px;
  flex-shrink: 0;
}

.folder-tree-panel :deep(.el-card) {
  height: 100%;
  border-color: #dbe3ef;
  box-shadow: var(--bd-shadow-md);
}

.folder-tree-panel :deep(.el-card__body) {
  height: calc(100% - 56px);
  overflow-y: auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

.card-header .el-icon {
  color: #2563eb;
}

.folder-tree-panel :deep(.el-tree) {
  --el-tree-node-hover-bg-color: #eef6ff;
  color: #334155;
  background: transparent;
}

.folder-tree-panel :deep(.el-tree-node__content) {
  height: 34px;
  border-radius: 8px;
  margin: 2px 0;
  transition:
    background var(--bd-transition),
    color var(--bd-transition);
}

.folder-tree-panel :deep(.el-tree-node__content:hover) {
  background: #eef6ff;
}

.folder-tree-panel :deep(.el-tree-node.is-current > .el-tree-node__content) {
  color: #1d4ed8;
  background: #dbeafe;
  font-weight: 700;
}

.folder-tree-panel :deep(.el-tree-node__expand-icon) {
  color: #7c8ca3;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 30px;
  color: #334155;
  border-radius: 6px;
  transition:
    color var(--bd-transition),
    transform var(--bd-transition);
}

.tree-node:hover {
  color: #2563eb;
  transform: translateX(2px);
}

.tree-node .el-icon {
  color: #64748b;
}

.tree-node:hover .el-icon {
  color: #2563eb;
}

.document-list-panel {
  flex: 1;
  overflow: hidden;
  min-width: 0;
}

.document-list-panel :deep(.el-card) {
  height: 100%;
  display: flex;
  flex-direction: column;
  border-color: #dbe3ef;
  box-shadow: var(--bd-shadow-md);
}

.document-list-panel :deep(.el-card__body) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.document-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.document-toolbar__title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-shrink: 0;
  min-width: max-content;
  white-space: nowrap;
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
}

.document-toolbar__title small {
  max-width: 280px;
  overflow: hidden;
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.document-toolbar__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex: 1;
  min-width: 360px;
}

.document-search {
  width: min(320px, 100%);
  flex: 0 1 320px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #dbe3ef;
  border-radius: 10px;
  background: #f8fafc;
  margin-bottom: 16px;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
}

.document-content {
  flex: 1;
  overflow-y: auto;
  color: #334155;
}

.document-content :deep(.el-empty) {
  min-height: 360px;
}

.document-content :deep(.el-empty__description p) {
  color: #334155;
  font-weight: 700;
}

.empty-tip {
  color: #64748b;
  font-size: 14px;
}

.document-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.document-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  padding: 8px 0;
}

.document-card {
  height: 240px;
}

.document-card :deep(.el-card) {
  height: 100%;
  border-radius: 12px;
  border-color: #dbe3ef;
}

.document-card :deep(.el-card__body) {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
}

.card-icon {
  margin-bottom: 12px;
}

.card-name {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
  margin-bottom: 8px;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #64748b;
  margin-bottom: 12px;
}

.card-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.inline-create {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  width: 100%;
}

.grant-console {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.grant-form {
  padding: 14px;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 8px;
  background: var(--bd-color-surface-soft);
}

.grant-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.grant-time {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--bd-color-muted);
  font-size: 12px;
}

.preview-frame {
  height: 70vh;
  border: 1px solid var(--bd-color-border-soft);
  border-radius: 8px;
  background: #f8fafc;
  overflow: hidden;
}

.preview-frame iframe {
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}

.pagination {
  display: flex;
  justify-content: center;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
  margin-top: 16px;
}

@media (max-width: 1180px) {
  .document-list-view {
    gap: 14px;
  }

  .folder-tree-panel {
    width: 260px;
  }

  .document-toolbar__actions {
    min-width: 100%;
    justify-content: flex-start;
  }
}
</style>



