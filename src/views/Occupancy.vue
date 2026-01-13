<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="occupancy-container">
    <div class="page-header">
      <h2>教室占用情况总览</h2>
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

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <el-icon class="stat-icon" :style="{ background: '#409eff' }">
            <School />
          </el-icon>
          <div class="stat-info">
            <h3>总教室数</h3>
            <p class="stat-number">{{ stats.totalClassrooms || 0 }}</p>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="stat-content">
          <el-icon class="stat-icon" :style="{ background: '#67c23a' }">
            <Check />
          </el-icon>
          <div class="stat-info">
            <h3>已占用教室</h3>
            <p class="stat-number">{{ stats.occupiedClassrooms || 0 }}</p>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="stat-content">
          <el-icon class="stat-icon" :style="{ background: '#e6a23c' }">
            <PieChart />
          </el-icon>
          <div class="stat-info">
            <h3>平均占用率</h3>
            <p class="stat-number">{{ stats.avgOccupancyRate || 0 }}%</p>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="stat-content">
          <el-icon class="stat-icon" :style="{ background: '#f56c6c' }">
            <Clock />
          </el-icon>
          <div class="stat-info">
            <h3>总预约时长</h3>
            <p class="stat-number">{{ stats.totalHours || 0 }} 小时</p>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 时间段繁忙度 -->
    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <h3>时间段繁忙度</h3>
          <el-button type="text" @click="showTimeSlotChart = !showTimeSlotChart">
            {{ showTimeSlotChart ? '隐藏图表' : '显示图表' }}
          </el-button>
        </div>
      </template>

      <div v-if="showTimeSlotChart" class="chart-container">
        <div ref="timeSlotChartRef" style="height: 300px;"></div>
      </div>

      <el-table :data="busySlots" style="width: 100%">
        <el-table-column prop="timeSlot" label="时间段" />
        <el-table-column prop="occupiedClassrooms" label="已占用教室数" />
        <el-table-column prop="totalClassrooms" label="总教室数" />
        <el-table-column prop="occupancyRate" label="占用率">
          <template #default="scope">
            <el-progress
              :percentage="scope.row.occupancyRate"
              :stroke-width="15"
              :color="getProgressColor(scope.row.occupancyRate)"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 教室占用排名 -->
    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <h3>教室占用率排名</h3>
          <div class="header-right">
            <el-date-picker
              v-model="rankingDateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="loadRankingData"
              style="width: 300px"
            />
          </div>
        </div>
      </template>

      <el-table :data="occupancyRanking" style="width: 100%">
        <el-table-column label="排名" width="80">
          <template #default="scope">
            <span class="rank-badge" :class="getRankClass(scope.$index)">
              {{ scope.$index + 1 }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="roomNumber" label="教室编号" />
        <el-table-column prop="location" label="位置" />
        <el-table-column prop="capacity" label="容量" />
        <el-table-column prop="bookingCount" label="预约次数" />
        <el-table-column prop="totalHours" label="总时长(小时)" />
        <el-table-column prop="occupancyRate" label="占用率">
          <template #default="scope">
            <div class="occupancy-rate">
              <span class="rate-value">{{ scope.row.occupancyRate }}%</span>
              <el-progress
                :percentage="scope.row.occupancyRate"
                :stroke-width="10"
                :color="getProgressColor(scope.row.occupancyRate)"
                style="flex: 1; margin-left: 10px;"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              @click="viewClassroomOccupancy(scope.row.classroomId)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 日占用统计 -->
    <el-card class="section-card">
      <template #header>
        <h3>日占用统计</h3>
      </template>

      <el-table :data="dailyStats" style="width: 100%">
        <el-table-column prop="roomNumber" label="教室编号" />
        <el-table-column prop="location" label="位置" />
        <el-table-column prop="bookingCount" label="预约次数" />
        <el-table-column prop="totalHours" label="总时长(小时)" />
        <el-table-column prop="occupancyRate" label="日占用率">
          <template #default="scope">
            <el-progress
              :percentage="scope.row.occupancyRate * 100"
              :stroke-width="15"
              :color="getProgressColor(scope.row.occupancyRate * 100)"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  School,
  Check,
  PieChart,
  Clock,
  Refresh
} from '@element-plus/icons-vue'
import {
  getDailyOccupancyStats,
  getOccupancyRanking,
  getBusiestTimeSlots
} from '@/api/occupancy'

const router = useRouter()

const selectedDate = ref(new Date())
const rankingDateRange = ref([new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), new Date()])
const showTimeSlotChart = ref(true)

const stats = reactive({
  totalClassrooms: 0,
  occupiedClassrooms: 0,
  avgOccupancyRate: 0,
  totalHours: 0
})

const busySlots = ref([])
const occupancyRanking = ref([])
const dailyStats = ref([])
const timeSlotChartRef = ref()

const loadOccupancyData = async () => {
  try {
    const dateStr = formatDate(selectedDate.value)

    // 加载日统计
    const dailyRes = await getDailyOccupancyStats(dateStr)
    dailyStats.value = dailyRes.data || []

    // 加载时间段繁忙度
    const busyRes = await getBusiestTimeSlots(dateStr)
    busySlots.value = busyRes.data || []

    // 计算统计信息
    calculateStats(dailyRes.data)

    // 渲染图表
    if (showTimeSlotChart.value) {
      nextTick(() => {
        renderTimeSlotChart()
      })
    }
  } catch (error) {
    console.error('加载占用数据失败:', error)
    ElMessage.error('加载数据失败')
  }
}

const loadRankingData = async () => {
  if (!rankingDateRange.value || rankingDateRange.value.length < 2) return

  try {
    const [startDate, endDate] = rankingDateRange.value
    const res = await getOccupancyRanking(
      formatDate(startDate),
      formatDate(endDate)
    )
    occupancyRanking.value = res.data || []
  } catch (error) {
    console.error('加载排名数据失败:', error)
    ElMessage.error('加载排名数据失败')
  }
}

const calculateStats = (data) => {
  if (!data || data.length === 0) {
    Object.assign(stats, {
      totalClassrooms: 0,
      occupiedClassrooms: 0,
      avgOccupancyRate: 0,
      totalHours: 0
    })
    return
  }

  const totalClassrooms = data.length
  const occupiedClassrooms = data.filter(item => item.bookingCount > 0).length
  const totalHours = data.reduce((sum, item) => sum + (item.totalHours || 0), 0)
  const avgOccupancyRate = data.length > 0
    ? (data.reduce((sum, item) => sum + (item.occupancyRate || 0), 0) / data.length) * 100
    : 0

  Object.assign(stats, {
    totalClassrooms,
    occupiedClassrooms,
    avgOccupancyRate: Math.round(avgOccupancyRate * 100) / 100,
    totalHours
  })
}

const renderTimeSlotChart = () => {
  if (!timeSlotChartRef.value) return

  const chart = echarts.init(timeSlotChartRef.value)

  const timeSlots = busySlots.value.map(item => item.timeSlot)
  const occupancyRates = busySlots.value.map(item => item.occupancyRate)

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>占用率: {c}%'
    },
    xAxis: {
      type: 'category',
      data: timeSlots,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '占用率 (%)',
      max: 100
    },
    series: [
      {
        name: '占用率',
        type: 'bar',
        data: occupancyRates,
        itemStyle: {
          color: function(params) {
            const colorList = [
              '#67c23a', '#e6a23c', '#f56c6c', '#909399',
              '#409eff', '#79bbff', '#b3d8ff', '#d9ecff'
            ]
            return colorList[params.dataIndex % colorList.length]
          }
        },
        markLine: {
          data: [
            { type: 'average', name: '平均值' }
          ]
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

  // 响应窗口大小变化
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const getProgressColor = (percentage) => {
  if (percentage >= 80) return '#f56c6c'
  if (percentage >= 60) return '#e6a23c'
  if (percentage >= 40) return '#409eff'
  return '#67c23a'
}

const getRankClass = (index) => {
  if (index === 0) return 'rank-first'
  if (index === 1) return 'rank-second'
  if (index === 2) return 'rank-third'
  return ''
}

const viewClassroomOccupancy = (classroomId) => {
  router.push(`/occupancy/classroom/${classroomId}`)
}

const formatDate = (date) => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

onMounted(() => {
  loadOccupancyData()
  loadRankingData()
})
</script>

<style scoped>
.occupancy-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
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
}

.section-card {
  margin-bottom: 30px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #333;
}

.header-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

.chart-container {
  margin-bottom: 20px;
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #f5f5f5;
  color: #666;
  font-weight: bold;
}

.rank-first {
  background: #ffd700;
  color: #333;
}

.rank-second {
  background: #c0c0c0;
  color: #333;
}

.rank-third {
  background: #cd7f32;
  color: white;
}

.occupancy-rate {
  display: flex;
  align-items: center;
}

.rate-value {
  min-width: 50px;
}
</style>
