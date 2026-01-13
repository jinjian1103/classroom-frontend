<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="classrooms-container">
    <div class="search-header">
      <h2>教室查询</h2>
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="输入教室号、位置或描述进行搜索..."
          @keyup.enter="handleSearch"
          style="width: 300px"
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch" />
          </template>
        </el-input>
      </div>
    </div>

    <el-card class="classrooms-card">
      <el-table :data="classrooms" style="width: 100%">
        <el-table-column prop="roomNumber" label="教室编号" width="120" />
        <el-table-column prop="capacity" label="容量" width="80" />
        <el-table-column prop="location" label="位置" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作" width="250">  <!-- 修改宽度为250 -->
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              @click="handleBooking(scope.row)"
              :disabled="scope.row.status !== 'AVAILABLE'"
            >
              借用
            </el-button>
            <el-button
              size="small"
              type="warning"
              @click="handleRepair(scope.row)"
            >
              报修
            </el-button>
            <!-- 添加占用查看按钮 -->
            <el-button
              size="small"
              type="info"
              @click="viewOccupancy(scope.row)"
            >
              占用情况
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 借用对话框 -->
    <el-dialog v-model="bookingDialogVisible" title="申请借用教室" width="500px">
      <el-form ref="bookingFormRef" :model="bookingForm" :rules="bookingRules">
        <el-form-item label="教室">
          <el-input :value="selectedClassroom?.roomNumber" disabled />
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
        <el-form-item label="教室">
          <el-input :value="selectedClassroom?.roomNumber" disabled />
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
import { useRouter } from 'vue-router'  // 添加useRouter导入
import { Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  searchClassrooms
} from '@/api/classroom'
import {
  createBooking,
  checkTimeConflict as apiCheckTimeConflict
} from '@/api/booking'
import {
  createRepair
} from '@/api/repair'

const router = useRouter()  // 初始化router
const searchKeyword = ref('')
const classrooms = ref([])

// 借用相关
const bookingDialogVisible = ref(false)
const bookingLoading = ref(false)
const timeConflict = ref(false)
const selectedClassroom = ref(null)
const bookingFormRef = ref()
const bookingForm = reactive({
  startTime: '',
  endTime: '',
  purpose: ''
})

const bookingRules = {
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
  issueDescription: ''
})

const repairRules = {
  issueDescription: [
    { required: true, message: '请输入问题描述', trigger: 'blur' }
  ]
}

const getStatusTagType = (status) => {
  const typeMap = {
    'AVAILABLE': 'success',
    'MAINTENANCE': 'warning',
    'BOOKED': 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    'AVAILABLE': '可用',
    'MAINTENANCE': '维修中',
    'BOOKED': '已借用'
  }
  return textMap[status] || status
}

const disabledDate = (time) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
}

const handleSearch = async () => {
  try {
    const res = await searchClassrooms(searchKeyword.value)
    classrooms.value = res.data || []
  } catch (error) {
    console.error('搜索失败:', error)
    classrooms.value = []
  }
}

const handleBooking = (classroom) => {
  selectedClassroom.value = classroom
  bookingDialogVisible.value = true

  // 设置默认时间为明天
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(9, 0, 0, 0)

  const endTime = new Date(tomorrow)
  endTime.setHours(11, 0, 0, 0)

  bookingForm.startTime = formatDateTime(tomorrow)
  bookingForm.endTime = formatDateTime(endTime)
  bookingForm.purpose = ''
  timeConflict.value = false
}

const handleRepair = (classroom) => {
  selectedClassroom.value = classroom
  repairDialogVisible.value = true
  repairForm.issueDescription = ''
}

// 添加查看占用情况函数
const viewOccupancy = (classroom) => {
  router.push(`/occupancy/classroom/${classroom.id}`)
}

const checkTimeConflict = async () => {
  if (!selectedClassroom.value || !bookingForm.startTime || !bookingForm.endTime) {
    return
  }

  try {
    const res = await apiCheckTimeConflict(
      selectedClassroom.value.id,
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
      classroomId: selectedClassroom.value.id,
      startTime: bookingForm.startTime,
      endTime: bookingForm.endTime,
      purpose: bookingForm.purpose
    })

    ElMessage.success('借用申请提交成功')
    bookingDialogVisible.value = false
    handleSearch() // 刷新列表
  } catch (error) {
    console.error('提交失败:', error)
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
      classroomId: selectedClassroom.value.id,
      issueDescription: repairForm.issueDescription
    })

    ElMessage.success('报修申请提交成功')
    repairDialogVisible.value = false
    handleSearch() // 刷新列表
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    repairLoading.value = false
  }
}

const formatDateTime = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

onMounted(() => {
  handleSearch()
})
</script>

<style scoped>
.classrooms-container {
  max-width: 1200px;
  margin: 0 auto;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-header h2 {
  margin: 0;
  color: #333;
}

.search-box {
  display: flex;
  gap: 10px;
}

.classrooms-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
