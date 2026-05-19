// src/utils/api.js
import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const chatAPI = {
  send: (message, history=[], userContext={}) =>
    api.post('/chat/', { message, history, user_context: userContext }),
}

export const coursesAPI = {
  getAll:  (params={})          => api.get('/courses/', { params }),
  search:  (q, params={})       => api.get('/courses/search', { params: { q, ...params } }),
  getById: (id)                 => api.get(`/courses/${id}`),
  regenerate: (id)              => api.post(`/courses/${id}/regenerate`),
  create:  (payload)            => api.post('/courses/', payload),
  createFromFile: (formData)    => api.post('/courses/from-file', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
}

export const youtubeAPI = {
  search: (q, level=null, limit=6) =>
    api.get('/youtube/search', { params: { q, level, limit } }),
}

export const quizAPI = {
  generate: (topic, level='beginner', questions=5) =>
    api.get('/quiz/generate', { params: { topic, level, questions } }),
}

export const roadmapAPI = {
  generate: (topic, level='beginner') =>
    api.get('/roadmap/generate', { params: { topic, level } }),
}

export default api
