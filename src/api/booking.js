import request from '@/utils/request'

export function getMyBookings() {
  return request({
    url: '/bookings/my',
    method: 'get'
  })
}

export function getAllBookings() {
  return request({
    url: '/bookings',
    method: 'get'
  })
}

export function createBooking(data) {
  return request({
    url: '/bookings',
    method: 'post',
    data
  })
}

export function updateBookingStatus(id, status) {
  return request({
    url: `/bookings/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function checkTimeConflict(classroomId, startTime, endTime) {
  return request({
    url: '/bookings/check-conflict',
    method: 'get',
    params: { classroomId, startTime, endTime }
  })
}
