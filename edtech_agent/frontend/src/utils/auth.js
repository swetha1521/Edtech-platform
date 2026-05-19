export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

export function isAuthenticated() {
  return Boolean(getStoredUser())
}

export function isAdmin() {
  const user = getStoredUser()
  return user?.role === 'admin'
}

export function clearAuth() {
  localStorage.removeItem('user')
}
