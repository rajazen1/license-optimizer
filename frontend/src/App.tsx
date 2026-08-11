import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useLossStore } from './store/lossStore'
import DashboardPage from './pages/DashboardPage'
import IntakePage from './pages/IntakePage'
import InventoryPage from './pages/InventoryPage'
import EcosystemFitPage from './pages/EcosystemFitPage'
import AlternativesPage from './pages/AlternativesPage'
import RenewalsPage from './pages/RenewalsPage'
import ReportsPage from './pages/ReportsPage'
import AgentsPage from './pages/AgentsPage'
import LoginPage from './pages/LoginPage'

export default function App() {
  const auth = useLossStore(s => s.auth)
  const loadHistory = useLossStore(s => s.loadHistory)
  const role = auth?.role

  useEffect(() => { if (auth) loadHistory() }, [auth])

  if (!auth) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="*" element={<LoginPage />} />
        </Routes>
      </BrowserRouter>
    )
  }

  const pages = (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/intake" element={<IntakePage />} />
      <Route path="/inventory" element={<InventoryPage />} />
      <Route path="/ecosystem-fit" element={<EcosystemFitPage />} />
      <Route path="/alternatives" element={<AlternativesPage />} />
      <Route path="/renewals" element={<RenewalsPage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/agents" element={<AgentsPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )

  return <BrowserRouter>{pages}</BrowserRouter>
}
