export function getToken() {
  return localStorage.getItem('token')
}

export function clearToken() {
  localStorage.removeItem('token')
}

function decodeBase64Url(str) {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  const pad = '='.repeat((4 - (base64.length % 4)) % 4)
  return atob(base64 + pad)
}

export function decodeJwt(token) {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const payloadJson = decodeBase64Url(parts[1])
  return JSON.parse(payloadJson)
}

export function getRoles(token = getToken()) {
  const decoded = decodeJwt(token)
  if (!decoded) return []

  const roles = decoded.roles
  return Array.isArray(roles) ? roles : []
}

export function isAuthenticated() {
  return !!getToken()
}

export function hasRole(role) {
  return getRoles().includes(role)
}

