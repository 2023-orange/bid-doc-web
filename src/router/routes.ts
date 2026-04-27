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
