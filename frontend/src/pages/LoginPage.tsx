import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles, LogIn } from 'lucide-react'
import { useLossStore } from '../store/lossStore'
import * as api from '../services/api'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const setAuth = useLossStore(s => s.setAuth)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.login({ username, password })
      setAuth(res.data)
      navigate('/dashboard')
    } catch (err: any) {
      if (!err?.response) {
        setError('Cannot reach server. Ensure backend is running on port 8000.')
      } else if (err.response?.status === 401) {
        setError('Invalid credentials. Try demo / demo123 or admin / admin123')
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="card p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-zen flex items-center justify-center shadow-glow-zen mx-auto mb-3">
              <Sparkles size={20} className="text-white" />
            </div>
            <h1 className="text-lg font-extrabold text-gray-900">License<span className="text-zen-600">Optimizer</span></h1>
            <p className="text-[11px] text-gray-400 mt-1">Sign in to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label-sm block mb-1.5">Username</label>
              <input className="input" value={username} onChange={e => setUsername(e.target.value)} placeholder="demo or admin" autoFocus />
            </div>
            <div>
              <label className="label-sm block mb-1.5">Password</label>
              <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" />
            </div>
            {error && <p className="text-[11px] text-rose-600 bg-rose-50 p-2 rounded-lg">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? 'Signing in...' : <><LogIn size={14} /> Sign In</>}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-gray-200">
            <p className="text-[10px] text-gray-400 text-center mb-2">Demo credentials</p>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <button onClick={() => { setUsername('demo'); setPassword('demo123') }} className="p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-gray-600">
                <span className="font-bold block">demo</span><span className="text-gray-400">demo123</span>
              </button>
              <button onClick={() => { setUsername('admin'); setPassword('admin123') }} className="p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-gray-600">
                <span className="font-bold block">admin</span><span className="text-gray-400">admin123</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
