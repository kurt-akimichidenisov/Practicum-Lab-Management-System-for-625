import axios from 'axios'
import { toast } from 'sonner'
import { clearStoredAuth, getToken } from '@/lib/storage'

interface ErrorPayload {
  code?: number
  message?: string
}

function handleUnauthorized() {
  clearStoredAuth()
  if (window.location.pathname !== '/login') {
    window.location.assign('/login')
  }
}

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    const payload = response.data as ErrorPayload | undefined
    if (payload && typeof payload.code === 'number' && payload.code !== 200) {
      const message = payload.message || '请求失败'
      toast.error(message)
      if (payload.code === 401) {
        handleUnauthorized()
      }
      return Promise.reject(new Error(message))
    }
    return response
  },
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const response = error.response
      const payload = response?.data as ErrorPayload | undefined
      const code = payload?.code ?? response?.status
      const message =
        payload?.message ||
        (response ? `请求失败（${response.status}）` : '网络异常，请检查后端服务是否启动')
      toast.error(message)
      if (code === 401) {
        handleUnauthorized()
      }
      return Promise.reject(new Error(message))
    }
    const message = error instanceof Error ? error.message : '请求失败'
    toast.error(message)
    return Promise.reject(new Error(message))
  },
)

export default api
