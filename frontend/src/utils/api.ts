import  axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/login', credentials),
  signup: (userData: { name: string; email: string; password: string }) =>
    api.post('/profile', userData),
}

export const postsAPI = {
  getPosts: () => api.get('/posts'),
  createPost: (content: string, media_url?: string) => 
    api.post('/posts', { content, media_url }),
  reactToPost: (postId: string, type: 'like' | 'dislike') =>
    api.post(`/reactions/${postId}`, { type }).then(res => res.data),
  getComments: (postId: string) => api.get(`/comments/${postId}`), // GET comments
  addComment: (postId: string, text: string) =>
    api.post(`/comments/${postId}`, { text }).then(res => res.data),
}

export const usersAPI = {
  getUserById: (id: string) => api.get(`/profile/${id}`),
  updateUser: (id: string, data: any) =>
  api.put(`/profile/${id}`, {
    ...data,   // make sure it matches your Profile model
  }).then(res => res.data),
}


export default api
 