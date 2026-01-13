import request from '@/utils/request'

export function searchClassrooms(keyword) {
  return request({
    url: '/classrooms/search',
    method: 'get',
    params: { keyword }
  })
}

export function getAllClassrooms() {
  return request({
    url: '/classrooms',
    method: 'get'
  })
}

export function getClassroomById(id) {
  return request({
    url: `/classrooms/${id}`,
    method: 'get'
  })
}

export function createClassroom(data) {
  return request({
    url: '/classrooms',
    method: 'post',
    data
  })
}

export function updateClassroom(id, data) {
  return request({
    url: `/classrooms/${id}`,
    method: 'put',
    data
  })
}

export function deleteClassroom(id) {
  return request({
    url: `/classrooms/${id}`,
    method: 'delete'
  })
}
