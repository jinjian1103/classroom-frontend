import request from '@/utils/request'

export function getClassroomOccupancy(classroomId, date) {
  return request({
    url: `/occupancy/classroom/${classroomId}/date/${date}`,
    method: 'get'
  })
}

export function getWeeklyOccupancy(classroomId, startDate) {
  // 格式化日期为 YYYY-MM-DD
  const formattedDate = formatDate(startDate)
  return request({
    url: `/occupancy/classroom/${classroomId}/weekly`,
    method: 'get',
    params: { startDate: formattedDate }
  })
}

export function getDailyOccupancyStats(date) {
  const formattedDate = formatDate(date)
  return request({
    url: '/occupancy/daily-stats',
    method: 'get',
    params: { date: formattedDate }
  })
}

export function getMonthlyHeatmapData(classroomId, year, month) {
  return request({
    url: `/occupancy/classroom/${classroomId}/monthly-heatmap`,
    method: 'get',
    params: { year, month }
  })
}

export function getOccupancyRanking(startDate, endDate) {
  const formattedStartDate = formatDate(startDate)
  const formattedEndDate = formatDate(endDate)
  return request({
    url: '/occupancy/ranking',
    method: 'get',
    params: {
      startDate: formattedStartDate,
      endDate: formattedEndDate
    }
  })
}

export function getBusiestTimeSlots(date) {
  const formattedDate = formatDate(date)
  return request({
    url: '/occupancy/busy-slots',
    method: 'get',
    params: { date: formattedDate }
  })
}

export function getClassroomTimeline(classroomId, date) {
  const formattedDate = formatDate(date)
  return request({
    url: `/occupancy/classroom/${classroomId}/timeline`,
    method: 'get',
    params: { date: formattedDate }
  })
}

// 辅助函数：格式化日期为 YYYY-MM-DD
function formatDate(date) {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
