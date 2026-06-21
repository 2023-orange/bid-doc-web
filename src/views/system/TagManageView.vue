<template>
  <div class="tag-page">
    <el-card shadow="never" class="tag-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><CollectionTag /></el-icon>
            <span>标签管理</span>
          </div>
          <div class="page-actions">
            <el-input v-model="newTagName" clearable placeholder="新标签名称" class="tag-input" @keyup.enter="createTag" />
            <el-button type="primary" :icon="Plus" :loading="creating" @click="createTag">新建标签</el-button>
            <el-button :icon="Refresh" :loading="loading" @click="fetchTags">刷新</el-button>
          </div>
        </div>
      </template>

      <el-table :data="tags" v-loading="loading" border stripe>
        <el-table-column prop="name" label="标签名称" min-width="220" />
        <el-table-column prop="id" label="标签 ID" min-width="220" />
        <el-table-column prop="createdBy" label="创建人" min-width="120" />
        <el-table-column prop="createdAt" label="创建时间" min-width="170">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" :icon="Delete" @click="deleteTag(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CollectionTag, Delete, Plus, Refresh } from '@element-plus/icons-vue'
import { createTagApi, deleteTagApi, getTagsApi } from '@/api/tag'
import type { Tag } from '@/types/tag'
import { formatDate } from '@/utils/format'

const loading = ref(false)
const creating = ref(false)
const newTagName = ref('')
const tags = ref<Tag[]>([])

const fetchTags = async () => {
  loading.value = true
  try {
    tags.value = await getTagsApi()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const createTag = async () => {
  const name = newTagName.value.trim()
  if (!name) {
    ElMessage.warning('请输入标签名称')
    return
  }
  creating.value = true
  try {
    await createTagApi({ name })
    newTagName.value = ''
    ElMessage.success('标签已创建')
    fetchTags()
  } catch (error) {
    console.error(error)
  } finally {
    creating.value = false
  }
}

const deleteTag = async (tag: Tag) => {
  try {
    await ElMessageBox.confirm(`确定删除标签 "${tag.name}" 吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteTagApi(tag.id)
    ElMessage.success('标签已删除')
    fetchTags()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(fetchTags)
</script>

<style scoped>
.tag-page {
  height: calc(100vh - 120px);
}

.tag-card {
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

.tag-input {
  width: 220px;
}
</style>
