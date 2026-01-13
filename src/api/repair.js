import request from '@/utils/request'

export function getMyRepairs() {
  return request({
    url: '/repairs/my',
    method: 'get'
  })
}

export function getAllRepairs() {
  return request({
    url: '/repairs',
    method: 'get'
  })
}

export function createRepair(data) {
  return request({
    url: '/repairs',
    method: 'post',
    data
  })
}

export function updateRepairStatus(id, status) {
  return request({
    url: `/repairs/${id}/status`,
    method: 'put',
    data: { status }
  })
}
