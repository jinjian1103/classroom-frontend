<!-- eslint-disable vue/multi-word-component-names -->
 <template>
  <div class="admin-bookings-container">
    <div class="page-header">
      <h2>借用审核</h2>
      <div class="filter-buttons">
        <el-radio-group v-model="filterStatus" @change="loadBookings">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="PENDING">待审核</el-radio-button>
          <el-radio-button label="APPROVED">已通过</el-radio-button>
          <el-radio-button label="REJECTED">已拒绝</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <el-card class="bookings-card">
      <el-table :data="bookings" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userName" label="申请人" width="100" />
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column label="借用时间" width="200">
          <template #default="scope">
            <div>{{ formatDateTime(scope.row.startTime) }}</div>
            <div>至 {{ formatDateTime(scope.row.endTime) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="purpose" label="借用用途" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getBookingStatusTagType(scope.row.status)">
              {{ getBookingStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" v-if="filterStatus !== 'APPROVED' && filterStatus !== 'REJECTED'">
          <template #default="scope">
            <el-button
              size="small"
              type="success"
              @click="handleApprove(scope.row)"
              :disabled="scope.row.status !== 'PENDING'"
            >
              通过
            </el-button>
            <el-button
              size="small"
              type="danger"
              @click="handleReject(scope.row)"
              :disabled="scope.row.status !== 'PENDING'"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadBookings"
          @current-change="loadBookings"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAllBookings, updateBookingStatus } from '@/api/booking'

const filterStatus = ref('')
const bookings = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const getBookingStatusTagType = (status) => {
  const typeMap = {
    'PENDING': 'warning',
    'APPROVED': 'success',
    'REJECTED': 'danger'
  }
  return typeMap[status] || 'info'
}

const getBookingStatusText = (status) => {
  const textMap = {
    'PENDING': '待审核',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝'
  }
  return textMap[status] || status
}

const loadBookings = async () => {
  try {
    const res = await getAllBookings()
    if (res.data) {
      let filteredBookings = res.data

      // 根据筛选条件过滤
      if (filterStatus.value) {
        filteredBookings = filteredBookings.filter(
          booking => booking.status === filterStatus.value
        )
      }

      bookings.value = filteredBookings
      total.value = filteredBookings.length
    }
  } catch (error) {
    console.error('加载借用申请失败:', error)
    ElMessage.error('加载借用申请失败')
  }
}

const handleApprove = async (booking) => {
  try {
    await ElMessageBox.confirm(
      `确定要通过 "${booking.userName}" 对教室 "${booking.roomNumber}" 的借用申请吗？`,
      '确认通过',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    await updateBookingStatus(booking.id, 'APPROVED')
    ElMessage.success('借用申请已通过')
    loadBookings()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

const handleReject = async (booking) => {
  try {
    await ElMessageBox.confirm(
      `确定要拒绝 "${booking.userName}" 对教室 "${booking.roomNumber}" 的借用申请吗？`,
      '确认拒绝',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await updateBookingStatus(booking.id, 'REJECTED')
    ElMessage.success('借用申请已拒绝')
    loadBookings()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('操作失败:', error)
      ElMessage.error('操作失败')
    }
  }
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
.admin-bookings-container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 20px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.bookings-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>
