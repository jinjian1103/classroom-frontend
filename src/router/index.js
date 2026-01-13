import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    redirect: '/dashboard',
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/user/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/user/classrooms',
    name: 'UserClassrooms',
    component: () => import('@/views/user/Classrooms.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/user/bookings',
    name: 'UserBookings',
    component: () => import('@/views/user/Bookings.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/user/repairs',
    name: 'UserRepairs',
    component: () => import('@/views/user/Repairs.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/user/profile',
    name: 'UserProfile',
    component: () => import('@/views/user/Profile.vue'),
    meta: { requiresAuth: true }
  },

  {
  path: '/occupancy',
  name: 'Occupancy',
  component: () => import('@/views/Occupancy.vue'),
  meta: { requiresAuth: true }
},
{
  path: '/occupancy/classroom/:id',
  name: 'ClassroomOccupancy',
  component: () => import('@/views/ClassroomOccupancy.vue'),
  meta: { requiresAuth: true }
},
  // 管理员路由
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: () => import('@/views/admin/Dashboard.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: () => import('@/views/admin/Users.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/classrooms',
    name: 'AdminClassrooms',
    component: () => import('@/views/admin/Classrooms.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/bookings',
    name: 'AdminBookings',
    component: () => import('@/views/admin/Bookings.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/repairs',
    name: 'AdminRepairs',
    component: () => import('@/views/admin/Repairs.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()

  // 尝试获取当前用户
  if (!userStore.user) {
    try {
      await userStore.fetchCurrentUser()
    } catch {
      // 获取失败，用户未登录
    }
  }

  // 检查是否需要认证
  if (to.meta.requiresAuth) {
    if (!userStore.user) {
      // 未登录，跳转到登录页
      next('/login')
      return
    }

    // 检查是否需要管理员权限
    if (to.meta.requiresAdmin && userStore.user.role !== 'ADMIN') {
      // 不是管理员，根据当前用户角色跳转到对应页面
      if (userStore.user.role === 'USER') {
        next('/dashboard')
      } else {
        next('/login')
      }
      return
    }

    // 如果是普通用户访问管理员路由，重定向到用户首页
    if (to.path.startsWith('/admin') && userStore.user.role === 'USER') {
      next('/dashboard')
      return
    }
  }

  next()
})

export default router
