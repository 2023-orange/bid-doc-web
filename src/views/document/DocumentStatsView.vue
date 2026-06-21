<template>
  <div class="document-stats-view">
    <el-row :gutter="16">
      <!-- 存储统计卡片 -->
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><FolderOpened /></el-icon>
              <span>存储统计</span>
            </div>
          </template>
          <div v-loading="storageLoading" class="stat-content">
            <div class="stat-item">
              <div class="stat-label">文档总数</div>
              <div class="stat-value">{{ storageStats.totalDocuments.toLocaleString() }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">版本总数</div>
              <div class="stat-value">{{ storageStats.totalVersions.toLocaleString() }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">存储空间</div>
              <div class="stat-value">{{ formatFileSize(storageStats.totalSize) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 文档类型分布 -->
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><PieChart /></el-icon>
              <span>文档类型分布</span>
            </div>
          </template>
          <div v-loading="typeLoading" class="chart-container">
            <div ref="typeChartRef" class="chart"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px">
      <!-- 热门文档排行 -->
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>热门文档排行</span>
              <el-select v-model="popularDays" size="small" style="width: 100px; margin-left: auto" @change="fetchPopularDocuments">
                <el-option label="最近7天" :value="7" />
                <el-option label="最近30天" :value="30" />
                <el-option label="最近90天" :value="90" />
              </el-select>
            </div>
          </template>
          <div v-loading="popularLoading" class="popular-list">
            <el-empty v-if="popularDocuments.length === 0" description="暂无数据" />
            <div v-else>
              <div v-for="(doc, index) in popularDocuments" :key="doc.id" class="popular-item">
                <div class="popular-rank" :class="`rank-${index + 1}`">{{ index + 1 }}</div>
                <div class="popular-info">
                  <div class="popular-name">{{ doc.name }}</div>
                  <div class="popular-count">下载 {{ doc.downloadCount }} 次</div>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 热门搜索 -->
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <el-icon><Search /></el-icon>
              <span>热门搜索</span>
              <el-select v-model="hotSearchDays" size="small" style="width: 100px; margin-left: auto" @change="fetchHotSearch">
                <el-option label="最近7天" :value="7" />
                <el-option label="最近30天" :value="30" />
                <el-option label="最近90天" :value="90" />
              </el-select>
            </div>
          </template>
          <div v-loading="hotSearchLoading" class="hot-search-list">
            <el-empty v-if="hotSearchList.length === 0" description="暂无数据" />
            <div v-else>
              <el-tag
                v-for="item in hotSearchList"
                :key="item.keyword"
                size="large"
                class="hot-search-tag"
                effect="plain"
              >
                {{ item.keyword }}
                <el-badge :value="item.searchCount" class="search-badge" />
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { FolderOpened, PieChart, TrendCharts, Search } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import { getStorageStats, getTypeStats, getPopularDocuments, getHotSearch } from '@/api/document'
import type { DocumentStorageStats, DocumentTypeStats, DocumentPopularItem, DocumentHotSearchItem } from '@/types/document'
import { formatFileSize } from '@/utils/file'

const typeChartRef = ref<HTMLElement>()
let typeChart: ECharts | null = null

const storageLoading = ref(false)
const typeLoading = ref(false)
const popularLoading = ref(false)
const hotSearchLoading = ref(false)

const storageStats = ref<DocumentStorageStats>({
  totalDocuments: 0,
  totalSize: 0,
  totalVersions: 0
})

const typeStats = ref<DocumentTypeStats[]>([])
const popularDocuments = ref<DocumentPopularItem[]>([])
const hotSearchList = ref<DocumentHotSearchItem[]>([])

const popularDays = ref(30)
const hotSearchDays = ref(7)

// MIME 类型映射
const mimeTypeMap: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'Word',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
  'application/vnd.ms-excel': 'Excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'application/vnd.ms-powerpoint': 'PPT',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPT',
  'image/jpeg': '图片',
  'image/png': '图片',
  'image/gif': '图片',
  'text/plain': '文本',
  'application/zip': '压缩包',
  'application/x-rar-compressed': '压缩包'
}

const getMimeTypeName = (mimeType: string): string => {
  return mimeTypeMap[mimeType] || '其他'
}

// 获取存储统计
const fetchStorageStats = async () => {
  storageLoading.value = true
  try {
    storageStats.value = await getStorageStats()
  } catch (error) {
    ElMessage.error('获取存储统计失败')
  } finally {
    storageLoading.value = false
  }
}

// 获取类型统计
const fetchTypeStats = async () => {
  typeLoading.value = true
  try {
    typeStats.value = await getTypeStats(10)
    renderTypeChart()
  } catch (error) {
    ElMessage.error('获取类型统计失败')
  } finally {
    typeLoading.value = false
  }
}

// 渲染类型分布图表
const renderTypeChart = () => {
  if (!typeChartRef.value) return

  if (!typeChart) {
    typeChart = echarts.init(typeChartRef.value)
  }

  const data = typeStats.value.map(item => ({
    name: getMimeTypeName(item.mimeType),
    value: item.count
  }))

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center'
    },
    series: [
      {
        name: '文档类型',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data
      }
    ]
  }

  typeChart.setOption(option)
}

// 获取热门文档
const fetchPopularDocuments = async () => {
  popularLoading.value = true
  try {
    popularDocuments.value = await getPopularDocuments(10, popularDays.value)
  } catch (error) {
    ElMessage.error('获取热门文档失败')
  } finally {
    popularLoading.value = false
  }
}

// 获取热门搜索
const fetchHotSearch = async () => {
  hotSearchLoading.value = true
  try {
    hotSearchList.value = await getHotSearch(20, hotSearchDays.value)
  } catch (error) {
    ElMessage.error('获取热门搜索失败')
  } finally {
    hotSearchLoading.value = false
  }
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  typeChart?.resize()
}

onMounted(() => {
  fetchStorageStats()
  fetchTypeStats()
  fetchPopularDocuments()
  fetchHotSearch()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  typeChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.document-stats-view {
  padding: 0;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  color: var(--bd-color-ink);
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 200px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: var(--bd-color-primary);
}

.chart-container {
  min-height: 300px;
}

.chart {
  width: 100%;
  height: 300px;
}

.popular-list {
  min-height: 400px;
  max-height: 500px;
  overflow-y: auto;
}

.popular-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  transition: background-color 0.3s;
}

.popular-item:hover {
  background-color: var(--el-fill-color-light);
}

.popular-item:last-child {
  border-bottom: none;
}

.popular-rank {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: bold;
  font-size: 16px;
  flex-shrink: 0;
}

.rank-1 {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #fff;
}

.rank-2 {
  background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
  color: #fff;
}

.rank-3 {
  background: linear-gradient(135deg, #cd7f32 0%, #e8a87c 100%);
  color: #fff;
}

.popular-rank:not(.rank-1):not(.rank-2):not(.rank-3) {
  background-color: var(--el-fill-color);
  color: var(--el-text-color-regular);
}

.popular-info {
  flex: 1;
  min-width: 0;
}

.popular-name {
  font-size: 14px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}

.popular-count {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.hot-search-list {
  min-height: 400px;
  padding: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-content: flex-start;
}

.hot-search-tag {
  cursor: pointer;
  transition: transform 0.2s;
  position: relative;
  padding-right: 32px;
}

.hot-search-tag:hover {
  transform: scale(1.05);
}

.search-badge {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
}

:deep(.el-badge__content) {
  background-color: var(--el-color-primary);
}
</style>
