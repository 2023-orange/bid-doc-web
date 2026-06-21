<template>
  <div class="notification-page">
    <el-card shadow="never" class="notification-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Bell /></el-icon>
            <span>通知中心</span>
            <el-badge :value="unreadCount" :hidden="unreadCount === 0" />
          </div>
          <div class="page-actions">
            <el-checkbox v-model="query.unreadOnly" @change="fetchNotifications">仅未读</el-checkbox>
            <el-button :icon="Refresh" :loading="loading" @click="fetchNotifications">刷新</el-button>
            <el-button type="primary" :icon="Check" @click="markAllRead">全部已读</el-button>
          </div>
        </div>
      </template>

      <el-table :data="notifications" v-loading="loading" border stripe>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.readFlag ? 'info' : 'warning'" effect="plain">{{ row.readFlag ? '已读' : '未读' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
        <el-table-column prop="content" label="内容" min-width="260" show-overflow-tooltip />
        <el-table-column prop="bizType" label="业务类型" min-width="120" />
        <el-table-column prop="bizId" label="业务 ID" min-width="160" />
        <el-table-column prop="createdAt" label="创建时间" min-width="170">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="row.readFlag" @click="markRead(row.id)">标记已读</el-button>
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
          @current-change="fetchNotifications"
          @size-change="fetchNotifications"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Bell, Check, Refresh } from '@element-plus/icons-vue'
import {
  getNotificationUnreadCountApi,
  getNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi
} from '@/api/notification'
import type { NotificationItem, NotificationQuery } from '@/types/notification'
import { formatDate } from '@/utils/format'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const unreadCount = ref(0)
const total = ref(0)
const notifications = ref<NotificationItem[]>([])

const query = reactive<NotificationQuery>({
  page: 1,
  size: 20,
  unreadOnly: false
})

const fetchUnread = async () => {
  try {
    const result = await getNotificationUnreadCountApi()
    unreadCount.value = result.count
  } catch (error) {
    console.error(error)
  }
}

const fetchNotifications = async () => {
  loading.value = true
  try {
    const result = await getNotificationsApi(query)
    notifications.value = result.list || result.records || []
    total.value = result.total
    fetchUnread()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const markRead = async (id: string) => {
  await markNotificationReadApi(id)
  ElMessage.success('已标记为已读')
  fetchNotifications()
}

const markAllRead = async () => {
  await markAllNotificationsReadApi()
  ElMessage.success('已全部标记为已读')
  fetchNotifications()
}

onMounted(fetchNotifications)
</script>

<style scoped>
.notification-page {
  height: calc(100vh - 120px);
}

.notification-card {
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

.table-pagination {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}
</style>
