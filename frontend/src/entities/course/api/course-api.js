import { request } from '../../../shared/api/http'

export function getCourses() {
  return request('/courses')
}

export function createCourse(payload) {
  return request('/courses', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateCourse(courseId, payload) {
  return request(`/courses/${courseId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteCourse(courseId) {
  return request(`/courses/${courseId}`, {
    method: 'DELETE',
  })
}
