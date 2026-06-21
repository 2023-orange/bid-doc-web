<template>
  <div class="dashboard-page">
    <el-alert type="info" :closable="false" style="margin-bottom: 16px">
      <template #title>
        <span>注意：完整的仪表盘统计功能需要后端实现 <code>GET /api/v1/dashboard/stats</code> 接口</span>
      </template>
    </el-alert>

    <!-- 快捷入口 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <el-card shadow="hover" class="quick-card" @click="navigateTo('/projects')">
          <div class="quick-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
            <el-icon :size="32"><Briefcase /></el-icon>
          </div>
          <div class="quick-title">项目管理</div>
          <div class="quick-desc">查看和管理项目</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <el-card shadow="hover" class="quick-card" @click="navigateTo('/documents')">
          <div class="quick-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
            <el-icon :size="32"><Document /></el-icon>
          </div>
          <div class="quick-title">文档管理</div>
          <div class="quick-desc">上传和浏览文档</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <el-card shadow="hover" class="quick-card" @click="navigateTo('/approvals')">
          <div class="quick-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
            <el-icon :size="32"><CircleCheck /></el-icon>
          </div>
          <div class="quick-title">审批任务</div>
          <div class="quick-desc">处理待办审批</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="8" :md="6" :lg="6">
        <el-card shadow="hover" class="quick-card" @click="navigateTo('/checklist-templates')">
          <div class="quick-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
            <el-icon :size="32"><List /></el-icon>
          </div>
          <div class="quick-title">清单模板</div>
          <div class="quick-desc">管理资料清单</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 统计卡片 -->
    <el-row :gutter="16" style="margin-bottom: 16px">
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <el-card shadow="never" class="stat-card">
          <el-statistic title="项目总数" :value="stats.totalProjects">
            <template #prefix>
              <el-icon style="color: #1890ff"><Briefcase /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <el-card shadow="never" class="stat-card">
          <el-statistic title="文档总数" :value="stats.totalDocuments">
            <template #prefix>
              <el-icon style="color: #52c41a"><Document /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <el-card shadow="never" class="stat-card">
          <el-statistic title="我的项目" :value="stats.myProjects">
            <template #prefix>
              <el-icon style="color: #faad14"><User /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <el-card shadow="never" class="stat-card">
          <el-statistic title="待办审批" :value="stats.pendingApprovals">
            <template #prefix>
              <el-icon style="color: #f5222d"><Bell /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近活动 -->
    <el-row :gutter="16">
      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>最近项目</span>
              <el-button type="primary" link @click="navigateTo('/projects')">查看全部</el-button>
            </div>
          </template>
          <el-empty v-if="recentProjects.length === 0" description="暂无项目" :image-size="80" />
          <div v-else class="recent-list">
            <div v-for="project in recentProjects" :key="project.id" class="recent-item" @click="navigateTo(`/projects/${project.id}`)">
              <div class="recent-icon">
                <el-icon><Briefcase /></el-icon>
              </div>
              <div class="recent-content">
                <div class="recent-title">{{ project.projectName }}</div>
                <div class="recent-meta">{{ project.projectNo }} • {{ formatDate(project.updatedAt) }}</div>
              </div>
              <el-icon class="recent-arrow"><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>快捷功能</span>
            </div>
          </template>
          <div class="feature-list">
            <el-button class="feature-item" @click="navigateTo('/documents')">
              <el-icon><Upload /></el-icon>
              <span>上传文档</span>
            </el-button>
            <el-button class="feature-item" @click="navigateTo('/projects')">
              <el-icon><Plus /></el-icon>
              <span>新建项目</span>
            </el-button>
            <el-button class="feature-item" @click="navigateTo('/checklist-templates')">
              <el-icon><List /></el-icon>
              <span>清单模板</span>
            </el-button>
            <el-button class="feature-item" @click="navigateTo('/system/departments')">
              <el-icon><OfficeBuilding /></el-icon>
              <span>部门管理</span>
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, Bell, Briefcase, CircleCheck, Document, List, OfficeBuilding, Plus, Upload, User } from '@element-plus/icons-vue'
import { formatDate } from '@/utils/format'

const router = useRouter()

const stats = ref({
  totalProjects: 0,
  totalDocuments: 0,
  myProjects: 0,
  pendingApprovals: 0
})

const recentProjects = ref<any[]>([])

const navigateTo = (path: string) => {
  router.push(path)
}

const fetchDashboardData = async () => {
  // TODO: 当后端实现 GET /api/v1/dashboard/stats 接口后，调用该接口获取数据
  // 目前使用占位数据
  stats.value = {
    totalProjects: 0,
    totalDocuments: 0,
    myProjects: 0,
    pendingApprovals: 0
  }
  recentProjects.value = []
}

onMounted(fetchDashboardData)
</script>

<style scoped>
.dashboard-page {
  padding: 16px;
  min-height: calc(100vh - 120px);
}

.quick-card {
  cursor: pointer;
  text-align: center;
  transition: all 0.3s;
}

.quick-card:hover {
  transform: translateY(-4px);
}

.quick-icon {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 64px;
  height: 64px;
  border-radius: 12px;
  color: #fff;
  margin-bottom: 12px;
}

.quick-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--bd-color-ink);
  margin-bottom: 4px;
}

.quick-desc {
  font-size: 13px;
  color: var(--bd-color-text-secondary);
}

.stat-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recent-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.recent-item:hover {
  background: var(--bd-color-background-soft);
}

.recent-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: var(--bd-color-primary-light);
  color: var(--bd-color-primary);
}

.recent-content {
  flex: 1;
}

.recent-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--bd-color-ink);
  margin-bottom: 4px;
}

.recent-meta {
  font-size: 12px;
  color: var(--bd-color-text-secondary);
}

.recent-arrow {
  color: var(--bd-color-text-secondary);
}

.feature-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  height: 80px;
  font-size: 14px;
}

.feature-item .el-icon {
  font-size: 24px;
}
</style>
