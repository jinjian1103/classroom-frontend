<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="sidebarWidth" class="sidebar">
      <div class="sidebar-header">
        <h2>教室管理系统</h2>
      </div>

      <div class="user-info">
        <div class="user-avatar">
          <el-avatar :size="80" :src="userAvatar">
            <span>{{ userStore.user?.name?.charAt(0) || 'U' }}</span>
          </el-avatar>
        </div>
        <h4>{{ userStore.user?.name }}</h4>
        <p>{{ userStore.user?.role === 'ADMIN' ? '管理员' : '普通用户' }}</p>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="nav-menu"
        :collapse="isCollapse"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/dashboard">
          <el-icon><HomeFilled /></el-icon>
          <span>首页概览</span>
        </el-menu-item>

        <el-menu-item index="/user/classrooms">
          <el-icon><Search /></el-icon>
          <span>教室查询</span>
        </el-menu-item>

        <!-- 添加占用情况菜单项 -->
        <el-menu-item index="/occupancy">
          <el-icon><TrendCharts /></el-icon>
          <span>占用情况</span>
        </el-menu-item>

        <el-menu-item index="/user/bookings">
          <el-icon><Calendar /></el-icon>
          <span>借用申请</span>
        </el-menu-item>

        <el-menu-item index="/user/repairs">
          <el-icon><Tools /></el-icon>
          <span>教室报修</span>
        </el-menu-item>

        <el-menu-item index="/user/profile">
          <el-icon><User /></el-icon>
          <span>个人信息</span>
        </el-menu-item>

        <el-menu-item @click="handleLogout">
          <el-icon><SwitchButton /></el-icon>
          <span>退出登录</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <el-container>
      <el-header class="main-header">
        <div class="header-left">
          <el-button
            :icon="isCollapse ? Expand : Fold"
            @click="toggleSidebar"
            text
          />
          <h3>{{ pageTitle }}</h3>
        </div>
        <div class="header-right">
          <span class="current-time">{{ currentTime }}</span>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessageBox } from 'element-plus'
import {
  HomeFilled,
  Search,
  Calendar,
  Tools,
  User,
  SwitchButton,
  Fold,
  Expand,
  TrendCharts  // 添加TrendCharts图标导入
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isCollapse = ref(false)
const currentTime = ref('')
let timer = null

const sidebarWidth = computed(() => isCollapse.value ? '64px' : '250px')
const activeMenu = computed(() => route.path)
const userAvatar = computed(() => '')
const pageTitle = computed(() => {
  const routeName = route.name
  const titleMap = {
    'Dashboard': '首页概览',
    'UserClassrooms': '教室查询',
    'UserBookings': '借用申请',
    'UserRepairs': '教室报修',
    'UserProfile': '个人信息',
    'Occupancy': '占用情况',  // 添加占用情况的标题映射
    'ClassroomOccupancy': '教室占用详情',  // 添加教室占用详情的标题映射
    'AdminDashboard': '管理首页',
    'AdminUsers': '用户管理',
    'AdminClassrooms': '教室管理',
    'AdminBookings': '借用审核',
    'AdminRepairs': '报修处理'
  }
  return titleMap[routeName] || '教室管理系统'
})

const updateCurrentTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN')
}

const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}

const handleMenuSelect = (index) => {
  router.push(index)
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await userStore.userLogout()
    router.push('/login')
  } catch  {
    // 用户取消
  }
}

onMounted(() => {
  updateCurrentTime()
  timer = setInterval(updateCurrentTime, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  transition: width 0.3s;
}

.sidebar-header {
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-header h2 {
  margin: 0;
  color: white;
  font-size: 18px;
}

.user-info {
  text-align: center;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.user-info h4 {
  margin: 15px 0 5px;
  color: white;
}

.user-info p {
  margin: 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
}

.nav-menu {
  border-right: none;
  background: transparent;
}

.nav-menu:not(.el-menu--collapse) {
  width: 250px;
}

.nav-menu .el-menu-item {
  color: white;
  height: 56px;
  line-height: 56px;
}

.nav-menu .el-menu-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-menu .el-menu-item.is-active {
  background-color: rgba(255, 255, 255, 0.2);
  border-left: 4px solid white;
}

.nav-menu .el-icon {
  color: white;
}

.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  border-bottom: 1px solid #eee;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-left h3 {
  margin: 0;
  color: #333;
}

.header-right {
  color: #666;
  font-size: 14px;
}

.main-content {
  background: #f5f5f5;
  padding: 20px;
}
</style>
