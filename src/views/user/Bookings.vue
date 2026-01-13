<!-- eslint-disable vue/multi-word-component-names --><template>
  <div class="bookings-container">
    <div class="page-header">
      <h2>我的借用记录</h2>
      <el-button type="primary" @click="router.push('/user/classrooms')">
        <el-icon><Plus /></el-icon>
        申请借用
      </el-button>
    </div>

    <el-card class="bookings-card">
      <div class="filter-section">
        <el-radio-group v-model="filterStatus" @change="loadBookings">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="PENDING">待审核</el-radio-button>
          <el-radio-button label="APPROVED">已通过</el-radio-button>
          <el-radio-button label="REJECTED">已拒绝</el-radio-button>
        </el-radio-group>
      </div>

      <el-table :data="bookings" style="width: 100%">
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column label="借用时间" width="220">
          <template #default="scope">
            <div>{{ formatDate(scope.row.startTime) }}</div>
            <div>至 {{ formatDate(scope.row.endTime) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="purpose" label="借用用途" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" v-if="filterStatus === 'PENDING' || filterStatus === ''">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'PENDING'"
              size="small"
              type="danger"
              @click="handleCancelBooking(scope.row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="bookings.length === 0" class="empty-state">
        <el-empty description="暂无借用记录" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getMyBookings } from '@/api/booking'

const router = useRouter()

const bookings = ref([])
const filterStatus = ref('')
const loading = ref(false)

const getStatusTagType = (status) => {
  const typeMap = {
    'PENDING': 'warning',
    'APPROVED': 'success',
    'REJECTED': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    'PENDING': '待审核',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝'
  }
  return textMap[status] || status
}

const loadBookings = async () => {
  try {
    loading.value = true
    const res = await getMyBookings()
    if (res.data) {
      let filteredBookings = res.data

      // 根据筛选条件过滤
      if (filterStatus.value) {
        filteredBookings = filteredBookings.filter(
          booking => booking.status === filterStatus.value
        )
      }

      bookings.value = filteredBookings
    }
  } catch (error) {
    console.error('加载借用记录失败:', error)
    ElMessage.error('加载借用记录失败')
  } finally {
    loading.value = false
  }
}

const handleCancelBooking = async (booking) => {
  try {
    await ElMessageBox.confirm(
      `确定要取消对教室 "${booking.roomNumber}" 的借用申请吗？`,
      '确认取消',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 这里需要添加取消借用的API调用
    // await cancelBooking(booking.id)
    ElMessage.success('借用申请已取消')
    loadBookings()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

const formatDate = (dateTimeStr) => {
  if (!dateTimeStr) return ''
  const date = new Date(dateTimeStr)
  return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

const formatDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return ''
  const date = new Date(dateTimeStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  loadBookings()
})
</script>

<style scoped>
.bookings-container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.bookings-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.filter-section {
  margin-bottom: 20px;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}
</style>
