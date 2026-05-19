import api from './api'

export const usersAPI = {
  register: (user) => api.post('/users/register', user),
  login: (user) => api.post('/users/login', user),
}
