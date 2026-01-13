<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="admin-dashboard-container">
    <h2 class="page-title">管理控制台</h2>

    <el-row :gutter="20" class="stats-grid">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409eff;">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <h3>用户总数</h3>
              <p class="stat-number">{{ stats.totalUsers || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67c23a;">
              <el-icon><School /></el-icon>
            </div>
            <div class="stat-info">
              <h3>教室总数</h3>
              <p class="stat-number">{{ stats.totalClassrooms || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6a23c;">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <h3>待审核申请</h3>
              <p class="stat-number">{{ stats.pendingBookings || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f56c6c;">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <h3>待处理报修</h3>
              <p class="stat-number">{{ stats.pendingRepairs || 0 }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="quick-links">
      <h3>快速管理</h3>
      <el-row :gutter="20" class="link-grid">
        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="link-card" shadow="hover" @click="router.push('/admin/users')">
            <div class="link-content">
              <el-icon class="link-icon"><User /></el-icon>
              <span class="link-text">用户管理</span>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="link-card" shadow="hover" @click="router.push('/admin/classrooms')">
            <div class="link-content">
              <el-icon class="link-icon"><School /></el-icon>
              <span class="link-text">教室管理</span>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="link-card" shadow="hover" @click="router.push('/admin/bookings')">
            <div class="link-content">
              <el-icon class="link-icon"><Calendar /></el-icon>
              <span class="link-text">借用审核</span>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="24" :sm="12" :md="6">
          <el-card class="link-card" shadow="hover" @click="router.push('/admin/repairs')">
            <div class="link-content">
              <el-icon class="link-icon"><Tools /></el-icon>
              <span class="link-text">报修处理</span>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  User,
  School,
  Clock,
  Warning,
  Calendar,
  Tools
} from '@element-plus/icons-vue'
import { getAllUsers } from '@/api/user'
import { getAllClassrooms } from '@/api/classroom'
import { getAllBookings } from '@/api/booking'
import { getAllRepairs } from '@/api/repair'

const router = useRouter()

const stats = reactive({
  totalUsers: 0,
  totalClassrooms: 0,
  pendingBookings: 0,
  pendingRepairs: 0
})

const loading = ref(false)

const loadStats = async () => {
  try {
    loading.value = true

    // 1. 获取用户总数
    const usersRes = await getAllUsers()
    if (usersRes.data) {
      stats.totalUsers = usersRes.data.length
    }

    // 2. 获取教室总数
    const classroomsRes = await getAllClassrooms()
    if (classroomsRes.data) {
      stats.totalClassrooms = classroomsRes.data.length
    }

    // 3. 获取待审核的借用申请
    const bookingsRes = await getAllBookings()
    if (bookingsRes.data) {
      stats.pendingBookings = bookingsRes.data.filter(
        booking => booking.status === 'PENDING'
      ).length
    }

    // 4. 获取待处理的报修
    const repairsRes = await getAllRepairs()
    if (repairsRes.data) {
      stats.pendingRepairs = repairsRes.data.filter(
        repair => repair.status === 'REPORTED'
      ).length
    }

  } catch (error) {
    console.error('加载统计信息失败:', error)
    ElMessage.error('加载统计信息失败')

    // 如果API调用失败，使用模拟数据作为fallback
    stats.totalUsers = 0
    stats.totalClassrooms = 0
    stats.pendingBookings = 0
    stats.pendingRepairs = 0
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.admin-dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-title {
  margin-bottom: 30px;
  color: #333;
  text-align: center;
  font-size: 24px;
  font-weight: 600;
}

.stats-grid {
  margin-bottom: 40px;
}

.stat-card {
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
  height: 100%;
  border: none;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15) !important;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 15px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 24px;
}

.stat-info h3 {
  margin: 0 0 10px;
  color: #666;
  font-size: 14px;
  font-weight: normal;
}

.stat-number {
  margin: 0;
  font-size: 28px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.quick-links {
  margin-top: 40px;
}

.quick-links h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 20px;
  font-weight: 600;
}

.link-grid {
  margin-top: 10px;
}

.link-card {
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
  padding: 30px 20px;
  height: 100%;
  border: none;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
}

.link-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.link-card:hover .link-text {
  color: white;
}

.link-card:hover .link-icon {
  color: white;
}

.link-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.link-icon {
  font-size: 48px;
  color: #409eff;
  transition: color 0.3s;
}

.link-text {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  transition: color 0.3s;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stat-content {
    padding: 15px 10px;
  }

  .stat-icon {
    width: 50px;
    height: 50px;
  }

  .stat-icon .el-icon {
    font-size: 20px;
  }

  .link-card {
    padding: 20px 15px;
  }

  .link-icon {
    font-size: 36px;
  }

  .link-text {
    font-size: 14px;
  }
}
</style>
