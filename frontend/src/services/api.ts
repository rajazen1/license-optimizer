import axios from 'axios'
import type { LicenseRecord } from '../types'

const api = axios.create({ baseURL: '/api/v1', timeout: 120_000 })

export const checkHealth = () => api.get('/health')
export const manualIntake = (data: { company_name?: string; industry?: string; licenses: LicenseRecord[] }) => api.post('/intake/manual', data)
export const aiAgentIntake = (data: { company_name: string; industry?: string; employee_count?: number }) => api.post('/intake/ai-agent', data)
export const listSessions = () => api.get('/sessions/')
export const getSession = (id: string) => api.get(`/sessions/${id}`)
export const login = (data: { username: string; password: string }) => api.post('/auth/login', data)
