// src/utils/api.js (students API section)
export const studentsAPI = {
  add: (student) => api.post('/students/', student),
  get: (query) => api.get('/students/', { params: query }),
  update: (query, updateData) => api.put('/students/', { query, update_data: updateData }),
  delete: (query) => api.delete('/students/', { data: query }),
}
