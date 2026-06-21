<template>
  <div class="audit-page">
    <el-card shadow="never" class="audit-card">
      <template #header>
        <div class="page-header">
          <div class="page-title">
            <el-icon><Notebook /></el-icon>
            <span>审计日志</span>
          </div>
          <div class="page-actions">
            <el-input v-model="query.moduleCode" clearable placeholder="模块码" class="query-input" />
            <el-input v-model="query.bizType" clearable placeholder="业务类型" class="query-input" />
            <el-input v-model="query.operationType" clearable placeholder="操作类型" class="query-input" />
            <el-input v-model="query.operatorUserId" clearable placeholder="操作者 ID" class="query-input" />
            <el-date-picker
              v-model="timeRange"
              type="datetimerange"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DDTHH:mm:ss[Z]"
              class="time-range"
            />
            <el-button :icon="Search" :loading="loading" @click="fetchLogs">查询</el-button>
          </div>
        </div>
      </template>

      <el-table :data="logs" v-loading="loading" border stripe>
        <el-table-column prop="operationTime" label="操作时间" min-width="170">
          <template #default="{ row }">{{ formatDate(row.operationTime) }}</template>
        </el-table-column>
        <el-table-column prop="moduleCode" label="模块" min-width="110" />
        <el-table-column prop="bizType" label="业务类型" min-width="120" />
        <el-table-column prop="bizId" label="业务 ID" min-width="170" />
        <el-table-column prop="operationType" label="操作" min-width="120" />
        <el-table-column prop="operatorUserId" label="操作者" min-width="120" />
        <el-table-column prop="requestId" label="请求 ID" min-width="180" show-overflow-tooltip />
        <el-table-column prop="extraData" label="扩展数据" min-width="220" show-overflow-tooltip />
      </el-table>

      <div class="table-pagination">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchLogs"
          @size-change="fetchLogs"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Notebook, Search } from '@element-plus/icons-vue'
import { getAuditLogsApi } from '@/api/audit'
import type { AuditLog, AuditLogQuery } from '@/types/audit'
import { formatDate } from '@/utils/format'

const loading = ref(false)
const logs = ref<AuditLog[]>([])
const total = ref(0)
const timeRange = ref<[string, string] | null>(null)

const query = reactive<AuditLogQuery>({
  moduleCode: '',
  bizType: '',
  operationType: '',
  operatorUserId: '',
  page: 1,
  size: 20
})

const compact = <T extends Record<string, unknown>>(data: T): Partial<T> => {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== '' && value !== undefined && value !== null)) as Partial<T>
}

const fetchLogs = async () => {
  loading.value = true
  try {
    const [startTime, endTime] = timeRange.value || []
    const result = await getAuditLogsApi(compact({
      ...query,
      startTime,
      endTime
    }))
    logs.value = result.list || result.records || []
    total.value = result.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(fetchLogs)
</script>

<style scoped>
.audit-page {
  height: calc(100vh - 120px);
}

.audit-card {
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

.page-actions {
  flex-wrap: wrap;
  justify-content: flex-end;
}

.query-input {
  width: 140px;
}

.time-range {
  width: 320px;
}

.table-pagination {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}
</style>
