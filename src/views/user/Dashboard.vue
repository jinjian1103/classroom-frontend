<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="dashboard-container">
    <h2 class="page-title">欢迎使用教室资源管理系统</h2>

    <div class="stats-grid">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-icon" style="background: #409eff;">
            <el-icon><School /></el-icon>
          </div>
          <div class="stat-info">
            <h3>可用教室</h3>
            <p class="stat-number">{{ stats.availableClassrooms || 0 }}</p>
            <p class="stat-hint">当前可借用教室数量</p>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card clickable-card" @click="goToMyBookings">
        <div class="stat-content">
          <div class="stat-icon" style="background: #67c23a;">
            <el-icon><Calendar /></el-icon>
          </div>
          <div class="stat-info">
            <h3>我的申请</h3>
            <p class="stat-number">{{ stats.myBookings || 0 }}</p>
            <p class="stat-hint">点击查看借用申请详情</p>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card clickable-card" @click="goToMyRepairs">
        <div class="stat-content">
          <div class="stat-icon" style="background: #e6a23c;">
            <el-icon><Tools /></el-icon>
          </div>
          <div class="stat-info">
            <h3>我的报修</h3>
            <p class="stat-number">{{ stats.myRepairs || 0 }}</p>
            <p class="stat-hint">点击查看报修记录详情</p>
          </div>
        </div>
      </el-card>
    </div>

    <div class="quick-actions">
      <h3>快速操作</h3>
      <div class="action-buttons">
        <el-button type="primary" @click="router.push('/user/classrooms')">
          <el-icon><Search /></el-icon>
          查询教室
        </el-button>
        <el-button type="success" @click="showBookingDialog">
          <el-icon><Calendar /></el-icon>
          申请借用
        </el-button>
        <el-button type="warning" @click="showRepairDialog">
          <el-icon><Tools /></el-icon>
          报修教室
        </el-button>
      </div>
    </div>

    <!-- 最近借用申请 -->
    <div class="recent-section" v-if="recentBookings.length > 0">
      <h3>最近借用申请</h3>
      <el-table :data="recentBookings" style="width: 100%" class="recent-table">
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column prop="startTime" label="开始时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.endTime) }}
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
      </el-table>
    </div>

    <!-- 最近报修记录 -->
    <div class="recent-section" v-if="recentRepairs.length > 0">
      <h3>最近报修记录</h3>
      <el-table :data="recentRepairs" style="width: 100%" class="recent-table">
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column prop="issueDescription" label="问题描述" />
        <el-table-column prop="createdAt" label="报修时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getRepairStatusTagType(scope.row.status)">
              {{ getRepairStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 借用申请对话框 -->
    <el-dialog v-model="bookingDialogVisible" title="申请借用教室" width="500px">
      <el-form ref="bookingFormRef" :model="bookingForm" :rules="bookingRules">
        <el-form-item label="选择教室" prop="classroomId">
          <el-select
            v-model="bookingForm.classroomId"
            placeholder="请选择教室"
            style="width: 100%"
            @change="handleClassroomChange"
          >
            <el-option
              v-for="classroom in availableClassrooms"
              :key="classroom.id"
              :label="`${classroom.roomNumber} (${classroom.location})`"
              :value="classroom.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="bookingForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            value-format="YYYY-MM-DDTHH:mm"
            :disabled-date="disabledDate"
            @change="checkTimeConflict"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="bookingForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
            value-format="YYYY-MM-DDTHH:mm"
            :disabled-date="disabledDate"
            @change="checkTimeConflict"
          />
        </el-form-item>

        <el-form-item label="借用用途" prop="purpose">
          <el-input
            v-model="bookingForm.purpose"
            type="textarea"
            :rows="3"
            placeholder="请输入借用用途"
          />
        </el-form-item>

        <el-alert
          v-if="timeConflict"
          title="该时间段教室已被占用，请选择其他时间！"
          type="error"
          :closable="false"
          show-icon
        />
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="bookingDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="bookingLoading"
            :disabled="timeConflict"
            @click="submitBooking"
          >
            提交申请
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 报修对话框 -->
    <el-dialog v-model="repairDialogVisible" title="提交教室报修" width="500px">
      <el-form ref="repairFormRef" :model="repairForm" :rules="repairRules">
        <el-form-item label="选择教室" prop="classroomId">
          <el-select
            v-model="repairForm.classroomId"
            placeholder="请选择教室"
            style="width: 100%"
          >
            <el-option
              v-for="classroom in classrooms"
              :key="classroom.id"
              :label="`${classroom.roomNumber} (${classroom.location})`"
              :value="classroom.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="问题描述" prop="issueDescription">
          <el-input
            v-model="repairForm.issueDescription"
            type="textarea"
            :rows="4"
            placeholder="请详细描述教室存在的问题"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="repairDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="repairLoading"
            @click="submitRepair"
          >
            提交报修
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  School,
  Calendar,
  Tools,
  Search
} from '@element-plus/icons-vue'
import {
  searchClassrooms
} from '@/api/classroom'
import {
  getMyBookings,
  createBooking,
  checkTimeConflict as checkTimeConflictAPI // ✅ 修改：重命名导入的API函数
} from '@/api/booking'
import {
  getMyRepairs,
  createRepair
} from '@/api/repair'

const router = useRouter()

const stats = reactive({
  availableClassrooms: 0,
  myBookings: 0,
  myRepairs: 0
})

const classrooms = ref([])
const availableClassrooms = ref([])
const recentBookings = ref([])
const recentRepairs = ref([])

// 借用相关
const bookingDialogVisible = ref(false)
const bookingLoading = ref(false)
const timeConflict = ref(false)
const bookingFormRef = ref()
const bookingForm = reactive({
  classroomId: '',
  startTime: '',
  endTime: '',
  purpose: ''
})

const bookingRules = {
  classroomId: [
    { required: true, message: '请选择教室', trigger: 'change' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ],
  purpose: [
    { required: true, message: '请输入借用用途', trigger: 'blur' }
  ]
}

// 报修相关
const repairDialogVisible = ref(false)
const repairLoading = ref(false)
const repairFormRef = ref()
const repairForm = reactive({
  classroomId: '',
  issueDescription: ''
})

const repairRules = {
  classroomId: [
    { required: true, message: '请选择教室', trigger: 'change' }
  ],
  issueDescription: [
    { required: true, message: '请输入问题描述', trigger: 'blur' }
  ]
}

const disabledDate = (time) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
}

// 格式化时间显示
const formatDateTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 借用申请状态标签类型
const getBookingStatusTagType = (status) => {
  const typeMap = {
    'PENDING': 'warning',
    'APPROVED': 'success',
    'REJECTED': 'danger'
  }
  return typeMap[status] || 'info'
}

// 借用申请状态文本
const getBookingStatusText = (status) => {
  const textMap = {
    'PENDING': '待审核',
    'APPROVED': '已批准',
    'REJECTED': '已拒绝'
  }
  return textMap[status] || status
}

// 报修状态标签类型
const getRepairStatusTagType = (status) => {
  const typeMap = {
    'REPORTED': 'warning',
    'RESOLVED': 'success'
  }
  return typeMap[status] || 'info'
}

// 报修状态文本
const getRepairStatusText = (status) => {
  const textMap = {
    'REPORTED': '待处理',
    'RESOLVED': '已解决'
  }
  return textMap[status] || status
}

// 跳转到我的借用申请页面
const goToMyBookings = () => {
  router.push('/user/bookings')
}

// 跳转到我的报修记录页面
const goToMyRepairs = () => {
  router.push('/user/repairs')
}

// 加载统计数据
const loadStats = async () => {
  try {
    // 1. 加载可用教室数量
    const classroomRes = await searchClassrooms('')
    if (classroomRes.data) {
      classrooms.value = classroomRes.data
      availableClassrooms.value = classroomRes.data.filter(c => c.status === 'AVAILABLE')
      stats.availableClassrooms = availableClassrooms.value.length
    }

    // 2. 加载我的借用申请
    const bookingsRes = await getMyBookings()
    if (bookingsRes.data) {
      stats.myBookings = bookingsRes.data.length
      // 只显示最近5条记录
      recentBookings.value = bookingsRes.data.slice(0, 5)
    }

    // 3. 加载我的报修记录
    const repairsRes = await getMyRepairs()
    if (repairsRes.data) {
      stats.myRepairs = repairsRes.data.length
      // 只显示最近5条记录
      recentRepairs.value = repairsRes.data.slice(0, 5)
    }

  } catch (error) {
    console.error('加载数据失败:', error)
    // 如果API调用失败，设置默认值
    stats.myBookings = 0
    stats.myRepairs = 0
    recentBookings.value = []
    recentRepairs.value = []
  }
}

const showBookingDialog = async () => {
  bookingDialogVisible.value = true
  if (availableClassrooms.value.length === 0) {
    await loadStats()
  }
}

const showRepairDialog = async () => {
  repairDialogVisible.value = true
  if (classrooms.value.length === 0) {
    await loadStats()
  }
}

const handleClassroomChange = () => {
  if (bookingForm.startTime && bookingForm.endTime) {
    checkTimeConflict()
  }
}

// ✅ 修改：重命名本地函数，避免与导入的API函数冲突
const checkTimeConflict = async () => {
  if (!bookingForm.classroomId || !bookingForm.startTime || !bookingForm.endTime) {
    return
  }

  try {
    // ✅ 修改：使用重命名后的API函数
    const res = await checkTimeConflictAPI(
      bookingForm.classroomId,
      bookingForm.startTime,
      bookingForm.endTime
    )
    timeConflict.value = res.data
  } catch (error) {
    console.error('检查时间冲突失败:', error)
  }
}

const submitBooking = async () => {
  if (!bookingFormRef.value) return

  try {
    await bookingFormRef.value.validate()

    if (timeConflict.value) {
      ElMessage.warning('时间冲突，请修改时间')
      return
    }

    bookingLoading.value = true

    await createBooking({
      classroomId: bookingForm.classroomId,
      startTime: bookingForm.startTime,
      endTime: bookingForm.endTime,
      purpose: bookingForm.purpose
    })

    ElMessage.success('借用申请提交成功')
    bookingDialogVisible.value = false
    bookingFormRef.value.resetFields()
    timeConflict.value = false

    // 提交成功后重新加载统计数据
    await loadStats()

  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败，请稍后重试')
  } finally {
    bookingLoading.value = false
  }
}

const submitRepair = async () => {
  if (!repairFormRef.value) return

  try {
    await repairFormRef.value.validate()
    repairLoading.value = true

    await createRepair({
      classroomId: repairForm.classroomId,
      issueDescription: repairForm.issueDescription
    })

    ElMessage.success('报修申请提交成功')
    repairDialogVisible.value = false
    repairFormRef.value.resetFields()

    // 提交成功后重新加载统计数据
    await loadStats()

  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败，请稍后重试')
  } finally {
    repairLoading.value = false
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-title {
  margin-bottom: 30px;
  color: #333;
  text-align: center;
  font-size: 28px;
  font-weight: bold;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.clickable-card {
  cursor: pointer;
}

.clickable-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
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

.stat-info {
  flex: 1;
}

.stat-info h3 {
  margin: 0 0 8px;
  color: #666;
  font-size: 14px;
  font-weight: normal;
}

.stat-number {
  margin: 0;
  font-size: 32px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.stat-hint {
  margin: 8px 0 0;
  color: #999;
  font-size: 12px;
}

.quick-actions {
  margin: 40px 0;
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.quick-actions h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 18px;
  border-left: 4px solid #409eff;
  padding-left: 10px;
}

.action-buttons {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  min-width: 150px;
  height: 60px;
  font-size: 16px;
  border-radius: 8px;
}

.action-buttons .el-icon {
  margin-right: 8px;
}

.recent-section {
  margin: 40px 0;
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.recent-section h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 18px;
  border-left: 4px solid #67c23a;
  padding-left: 10px;
}

.recent-table {
  margin-top: 10px;
}

.recent-table .el-table {
  border-radius: 8px;
  overflow: hidden;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .el-button {
    width: 100%;
  }

  .stat-content {
    padding: 15px;
  }
}
</style>
