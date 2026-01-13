<template>
  <div class="classroom-occupancy-container">
    <!-- 头部信息 -->
    <div class="classroom-header">
      <el-page-header @back="router.back()">
        <template #content>
          <div class="header-content">
            <h2>教室占用详情 - {{ classroomInfo.roomNumber }}</h2>
            <p class="location">{{ classroomInfo.location }}</p>
          </div>
        </template>
      </el-page-header>

      <div class="header-actions">
        <el-date-picker
          v-model="selectedDate"
          type="date"
          placeholder="选择日期"
          @change="loadOccupancyData"
          style="width: 200px"
        />
        <el-button type="primary" @click="loadOccupancyData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 基本信息卡片 -->
    <div class="info-cards">
      <el-card class="info-card">
        <div class="card-content">
          <el-icon class="card-icon">
            <Location />
          </el-icon>
          <div>
            <h3>教室位置</h3>
            <p>{{ classroomInfo.location }}</p>
          </div>
        </div>
      </el-card>

      <el-card class="info-card">
        <div class="card-content">
          <el-icon class="card-icon">
            <User />
          </el-icon>
          <div>
            <h3>教室容量</h3>
            <p>{{ classroomInfo.capacity }} 人</p>
          </div>
        </div>
      </el-card>

      <el-card class="info-card">
        <div class="card-content">
          <el-icon class="card-icon">
            <PieChart />
          </el-icon>
          <div>
            <h3>今日占用率</h3>
            <p class="occupancy-rate">{{ occupancyData.occupancyRate || 0 }}%</p>
          </div>
        </div>
      </el-card>

      <el-card class="info-card">
        <div class="card-content">
          <el-icon class="card-icon">
            <Calendar />
          </el-icon>
          <div>
            <h3>今日预约数</h3>
            <p>{{ occupancyData.totalBookings || 0 }} 次</p>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 时间段占用情况 -->
    <el-card class="section-card">
      <template #header>
        <h3>时间段占用情况</h3>
      </template>

      <div class="time-slots">
        <div
          v-for="(isOccupied, timeSlot) in occupancyData.timeSlots"
          :key="timeSlot"
          class="time-slot-item"
          :class="{ 'occupied': isOccupied }"
          @click="showSlotDetail(timeSlot, isOccupied)"
        >
          <div class="slot-time">{{ timeSlot }}</div>
          <div class="slot-status">
            <el-tag :type="isOccupied ? 'danger' : 'success'" size="small">
              {{ isOccupied ? '已占用' : '空闲' }}
            </el-tag>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 月占用热力图 -->
    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <h3>月占用热力图</h3>
          <div class="header-right">
            <el-date-picker
              v-model="heatmapMonth"
              type="month"
              placeholder="选择月份"
              @change="loadHeatmapData"
              style="width: 150px"
            />
          </div>
        </div>
      </template>

      <div class="heatmap-container">
        <div class="heatmap-header">
          <div class="day-header" v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day">
            {{ day }}
          </div>
        </div>
        <div class="heatmap-body">
          <div class="empty-day" v-for="n in firstDayOffset" :key="'empty-' + n"></div>
          <div
            v-for="day in daysInMonth"
            :key="day"
            class="heatmap-day"
            :class="getHeatmapDayClass(day)"
            @click="viewDayOccupancy(day)"
          >
            <div class="day-number">{{ day }}</div>
            <div class="day-data" v-if="heatmapData[day]">
              <div class="booking-count">{{ heatmapData[day].bookingCount }} 次</div>
              <div class="total-hours">{{ heatmapData[day].totalHours }} 小时</div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 周占用趋势 -->
    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <h3>周占用趋势</h3>
          <div class="header-right">
            <el-date-picker
              v-model="weekStartDate"
              type="date"
              placeholder="选择周起始日期"
              @change="loadWeeklyData"
              style="width: 200px"
            />
          </div>
        </div>
      </template>

      <div class="chart-container">
        <div ref="weeklyChartRef" style="height: 300px;"></div>
      </div>
    </el-card>

    <!-- 占用时间线 -->
    <el-card class="section-card">
      <template #header>
        <h3>今日占用时间线</h3>
      </template>

      <div class="timeline-container">
        <div class="timeline">
          <div
            v-for="slot in timeSlotsArray"
            :key="slot.time"
            class="timeline-slot"
            :style="{ left: slot.position + '%' }"
          >
            <div class="timeline-time">{{ slot.time }}</div>
          </div>

          <div
            v-for="(booking, index) in timelineBookings"
            :key="index"
            class="timeline-booking"
            :style="getBookingStyle(booking)"
            :title="`${booking.purpose} (${booking.bookedBy})`"
          >
            <div class="booking-info">
              <div class="booking-purpose">{{ booking.purpose }}</div>
              <div class="booking-user">{{ booking.bookedBy }}</div>
              <div class="booking-time">{{ booking.startTime }} - {{ booking.endTime }}</div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 时间段详情对话框 -->
    <el-dialog v-model="slotDetailVisible" :title="`${selectedSlotTime} 详情`" width="500px">
      <div v-if="selectedSlotDetail">
        <div class="slot-detail">
          <div class="detail-item">
            <span class="label">状态：</span>
            <el-tag :type="selectedSlotDetail.isOccupied ? 'danger' : 'success'">
              {{ selectedSlotDetail.isOccupied ? '已占用' : '空闲' }}
            </el-tag>
          </div>

          <template v-if="selectedSlotDetail.isOccupied">
            <div class="detail-item">
              <span class="label">借用者：</span>
              <span>{{ selectedSlotDetail.bookedBy }}</span>
            </div>
            <div class="detail-item">
              <span class="label">借用用途：</span>
              <span>{{ selectedSlotDetail.purpose }}</span>
            </div>
            <div class="detail-item">
              <span class="label">借用时间：</span>
              <span>{{ formatDateTime(selectedSlotDetail.bookingDate) }}</span>
            </div>
          </template>

          <div v-else class="empty-state">
            <el-icon><Calendar /></el-icon>
            <p>该时间段教室空闲</p>
            <el-button type="primary" @click="handleBooking">
              立即预约
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElMessage,
  ElPageHeader,
  ElDatePicker,
  ElButton,
  ElCard,
  ElTag,
  ElDialog,
  ElIcon
} from 'element-plus'
import * as echarts from 'echarts'
import {
  Refresh,
  Location,
  User,
  PieChart,
  Calendar
} from '@element-plus/icons-vue'
import { getClassroomById } from '@/api/classroom'
import {
  getClassroomOccupancy,
  getWeeklyOccupancy,
  getMonthlyHeatmapData,
  getClassroomTimeline
} from '@/api/occupancy'

const route = useRoute()
const router = useRouter()

const classroomId = parseInt(route.params.id)
const selectedDate = ref(new Date())
const heatmapMonth = ref(new Date())
const weekStartDate = ref(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
const slotDetailVisible = ref(false)

const classroomInfo = reactive({
  roomNumber: '',
  location: '',
  capacity: 0,
  status: ''
})

const occupancyData = reactive({
  timeSlots: {},
  occupancyRate: 0,
  totalBookings: 0
})

const heatmapData = ref({})
const weeklyData = ref([])
const timelineBookings = ref([])
const selectedSlotDetail = ref(null)
const selectedSlotTime = ref('')
const weeklyChartRef = ref()

// 计算月份天数等
const daysInMonth = computed(() => {
  const date = new Date(heatmapMonth.value)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  return new Date(year, month, 0).getDate()
})

const firstDayOffset = computed(() => {
  const date = new Date(heatmapMonth.value)
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
  return firstDay.getDay()
})

const timeSlotsArray = computed(() => {
  const slots = []
  for (let hour = 8; hour <= 20; hour++) {
    if (hour === 12) continue // 跳过午休
    const time = `${hour.toString().padStart(2, '0')}:00`
    const position = ((hour - 8) / (20 - 8)) * 100
    slots.push({ time, position })
  }
  return slots
})

const loadClassroomInfo = async () => {
  try {
    const res = await getClassroomById(classroomId)
    Object.assign(classroomInfo, res.data)
  } catch (error) {
    console.error('加载教室信息失败:', error)
  }
}

const loadOccupancyData = async () => {
  try {
    const dateStr = formatDate(selectedDate.value)
    const res = await getClassroomOccupancy(classroomId, dateStr)
    Object.assign(occupancyData, res.data)
  } catch (error) {
    console.error('加载占用数据失败:', error)
    ElMessage.error('加载数据失败')
  }
}

const loadHeatmapData = async () => {
  try {
    const date = new Date(heatmapMonth.value)
    const year = date.getFullYear()
    const month = date.getMonth() + 1

    const res = await getMonthlyHeatmapData(classroomId, year, month)

    // 转换数据格式
    const data = {}
    if (res.data) {
      res.data.forEach(item => {
        data[item.day] = {
          bookingCount: item.bookingCount,
          totalHours: item.totalHours
        }
      })
    }
    heatmapData.value = data
  } catch (error) {
    console.error('加载热力图数据失败:', error)
  }
}

const loadWeeklyData = async () => {
  try {
    const dateStr = formatDate(weekStartDate.value)
    const res = await getWeeklyOccupancy(classroomId, dateStr)
    weeklyData.value = res.data || []

    nextTick(() => {
      renderWeeklyChart()
    })
  } catch (error) {
    console.error('加载周数据失败:', error)
  }
}

const loadTimelineData = async () => {
  try {
    const dateStr = formatDate(selectedDate.value)
    const res = await getClassroomTimeline(classroomId, dateStr)
    timelineBookings.value = res.data || []
  } catch (error) {
    console.error('加载时间线数据失败:', error)
  }
}

const renderWeeklyChart = () => {
  if (!weeklyChartRef.value || !weeklyData.value.length) return

  const chart = echarts.init(weeklyChartRef.value)

  const days = weeklyData.value.map(item => item.weekDay)
  const bookingCounts = weeklyData.value.map(item => item.bookingCount)
  const totalHours = weeklyData.value.map(item => item.totalHours)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['预约次数', '总时长(小时)']
    },
    xAxis: {
      type: 'category',
      data: days
    },
    yAxis: [
      {
        type: 'value',
        name: '预约次数'
      },
      {
        type: 'value',
        name: '总时长(小时)'
      }
    ],
    series: [
      {
        name: '预约次数',
        type: 'bar',
        data: bookingCounts,
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '总时长(小时)',
        type: 'line',
        yAxisIndex: 1,
        data: totalHours,
        itemStyle: {
          color: '#67c23a'
        }
      }
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      containLabel: true
    }
  }

  chart.setOption(option)

  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const showSlotDetail = (timeSlot, isOccupied) => {
  selectedSlotTime.value = timeSlot
  selectedSlotDetail.value = {
    timeSlot,
    isOccupied,
    bookedBy: '张三', // 这里应该从后端获取具体数据
    purpose: '课堂教学',
    bookingDate: new Date()
  }
  slotDetailVisible.value = true
}

const getHeatmapDayClass = (day) => {
  const data = heatmapData.value[day]
  if (!data || data.bookingCount === 0) return 'heatmap-empty'

  if (data.bookingCount >= 5) return 'heatmap-high'
  if (data.bookingCount >= 3) return 'heatmap-medium'
  return 'heatmap-low'
}

const getBookingStyle = (booking) => {
  // 解析开始和结束时间
  const parseTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number)
    return hours * 60 + minutes // 转换为分钟
  }

  const startMinutes = parseTime(booking.startTime)
  const endMinutes = parseTime(booking.endTime)

  // 时间范围：8:00-20:00（共720分钟）
  const totalRange = (20 - 8) * 60 // 720分钟

  // 计算相对位置和宽度
  const startOffset = startMinutes - (8 * 60) // 相对于8:00的偏移
  const duration = endMinutes - startMinutes

  const position = (startOffset / totalRange) * 100
  const width = (duration / totalRange) * 100

  // 确保位置和宽度有效
  const validPosition = Math.max(0, Math.min(position, 100))
  const validWidth = Math.max(0, Math.min(width, 100 - validPosition))

  return {
    left: `${validPosition}%`,
    width: `${validWidth}%`
  }
}

const formatDate = (date) => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const formatDateTime = (date) => {
  const d = new Date(date)
  return d.toLocaleString('zh-CN')
}

const handleBooking = () => {
  router.push(`/user/bookings`)
}

const viewDayOccupancy = (day) => {
  const date = new Date(heatmapMonth.value)
  date.setDate(day)
  selectedDate.value = date
  loadOccupancyData()
}

onMounted(() => {
  loadClassroomInfo()
  loadOccupancyData()
  loadHeatmapData()
  loadWeeklyData()
  loadTimelineData()
})
</script>

<style scoped>
.classroom-occupancy-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.classroom-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header-content h2 {
  margin: 0;
  color: #333;
}

.header-content .location {
  margin: 5px 0 0;
  color: #666;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.info-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-icon {
  font-size: 40px;
  color: #409eff;
}

.card-content h3 {
  margin: 0 0 5px;
  color: #666;
  font-size: 14px;
  font-weight: normal;
}

.card-content p {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.occupancy-rate {
  color: #67c23a;
  font-size: 24px;
}

.section-card {
  margin-bottom: 30px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.time-slots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.time-slot-item {
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.time-slot-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.time-slot-item.occupied {
  background-color: #fff2f0;
  border-color: #ffccc7;
}

.slot-time {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
}

.heatmap-container {
  max-width: 800px;
  margin: 0 auto;
}

.heatmap-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px;
  margin-bottom: 10px;
}

.day-header {
  text-align: center;
  padding: 10px;
  font-weight: bold;
  color: #666;
}

.heatmap-body {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px;
}

.heatmap-day {
  aspect-ratio: 1;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 5px;
  cursor: pointer;
  transition: all 0.3s;
}

.heatmap-day:hover {
  background-color: #f5f7fa;
}

.heatmap-empty {
  background-color: #fafafa;
}

.heatmap-low {
  background-color: #e6f7ff;
}

.heatmap-medium {
  background-color: #bae7ff;
}

.heatmap-high {
  background-color: #1890ff;
  color: white;
}

.day-number {
  font-size: 12px;
  font-weight: bold;
}

.day-data {
  font-size: 10px;
  margin-top: 5px;
}

.chart-container {
  height: 300px;
}

.timeline-container {
  padding: 20px;
}

.timeline {
  position: relative;
  height: 80px;
  background: #f5f5f5;
  border-radius: 4px;
  overflow: hidden;
}

.timeline-slot {
  position: absolute;
  top: 0;
  height: 100%;
  width: 1px;
  background: #ddd;
}

.timeline-slot:first-child,
.timeline-slot:last-child {
  width: 2px;
  background: #999;
}

.timeline-time {
  position: absolute;
  top: -20px;
  left: -15px;
  font-size: 12px;
  color: #666;
}

.timeline-booking {
  position: absolute;
  top: 10px;
  height: 60px;
  background: #409eff;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
}

.timeline-booking:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 10;
}

.booking-info {
  padding: 5px;
  color: white;
}

.booking-purpose {
  font-size: 12px;
  font-weight: bold;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.booking-user {
  font-size: 10px;
  opacity: 0.9;
}

.booking-time {
  font-size: 9px;
  opacity: 0.8;
}

.slot-detail {
  padding: 10px;
}

.detail-item {
  margin-bottom: 15px;
}

.detail-item .label {
  display: inline-block;
  width: 80px;
  font-weight: bold;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}

.empty-state .el-icon {
  font-size: 60px;
  color: #409eff;
  margin-bottom: 20px;
}

.empty-state p {
  margin: 10px 0 20px;
  color: #666;
}
</style>
