import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/RegisterView.vue'),
    meta: { title: '注册' }
  },
  {
    path: '/',
    component: () => import('@/layouts/BasicLayout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: '仪表盘' }
      },
      {
        path: 'folders',
        name: 'Folders',
        component: () => import('@/views/folder/FolderTreeView.vue'),
        meta: { title: '文档管理' }
      },
      {
        path: 'system/departments',
        name: 'Departments',
        component: () => import('@/views/system/DepartmentListView.vue'),
        meta: { 
          title: '部门管理',
          roles: ['SUPER_ADMIN', 'DEPT_MANAGER']
        }
      },
      {
        path: 'system/users',
        name: 'Users',
        component: () => import('@/views/system/UserListView.vue'),
        meta: { 
          title: '用户管理',
          roles: ['SUPER_ADMIN']
        }
      },
      {
        path: 'system/roles',
        name: 'Roles',
        component: () => import('@/views/system/RoleListView.vue'),
        meta: {
          title: '角色管理',
          roles: ['SUPER_ADMIN']
        }
      },
      {
        path: 'system/tags',
        name: 'Tags',
        component: () => import('@/views/system/TagManageView.vue'),
        meta: {
          title: '标签管理',
          roles: ['SUPER_ADMIN']
        }
      },
      {
        path: 'system/audit',
        name: 'AuditLog',
        component: () => import('@/views/system/AuditLogView.vue'),
        meta: {
          title: '审计日志',
          roles: ['SUPER_ADMIN']
        }
      },
      {
        path: 'system/checklist-templates',
        name: 'ChecklistTemplates',
        component: () => import('@/views/checklist/ChecklistTemplateView.vue'),
        meta: {
          title: '清单模板',
          roles: ['SUPER_ADMIN']
        }
      },
      {
        path: 'system/workflow-definitions',
        name: 'WorkflowDefinitions',
        component: () => import('@/views/workflow/WorkflowDefinitionView.vue'),
        meta: {
          title: '流程定义',
          roles: ['SUPER_ADMIN']
        }
      },
      {
        path: 'documents',
        name: 'Documents',
        component: () => import('@/views/document/DocumentListView.vue'),
        meta: { title: '文档列表' }
      },
      {
        path: 'documents/:id',
        name: 'DocumentDetail',
        component: () => import('@/views/document/DocumentDetailView.vue'),
        meta: { title: '文档详情' }
      },
      {
        path: 'documents/stats',
        name: 'DocumentStats',
        component: () => import('@/views/document/DocumentStatsView.vue'),
        meta: { title: '文档统计' }
      },
      {
        path: 'projects',
        name: 'Projects',
        component: () => import('@/views/project/ProjectListView.vue'),
        meta: { title: '项目管理' }
      },
      {
        path: 'projects/:id',
        name: 'ProjectDetail',
        component: () => import('@/views/project/ProjectDetailView.vue'),
        meta: { title: '项目详情' }
      },
      {
        path: 'approvals',
        name: 'Approvals',
        component: () => import('@/views/approval/ApprovalTaskView.vue'),
        meta: { title: '审批任务' }
      },
      {
        path: 'notifications',
        name: 'Notifications',
        component: () => import('@/views/notification/NotificationCenterView.vue'),
        meta: { title: '通知中心' }
      }
    ]
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/exception/ForbiddenView.vue'),
    meta: { title: '403' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/exception/NotFoundView.vue'),
    meta: { title: '404' }
  }
]
