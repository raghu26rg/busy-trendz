import api from './apiClient'

export function getProfile() {
  return api.get('/api/profile')
}

export function updateProfile(payload) {
  return api.put('/api/profile', payload)
}

export function changePassword(payload) {
  return api.put('/api/change-password', payload)
}

