import React, { useEffect, useState } from 'react'
import { PaymentForm } from './components/PaymentForm'
import { BatchUpload } from './components/BatchUpload'
import { Dashboard } from './components/Dashboard'
import { Notifications } from './components/Notifications'
import { StaticDataView } from './components/StaticDataView'
import { DataStore } from './store/data'

export function App() {
  const [tab, setTab] = useState<'create' | 'batch' | 'dashboard' | 'static'>('create')

  useEffect(() => {
    DataStore.init()
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1>Payments Prototype</h1>
        <nav className="tabs">
          <button className={tab === 'create' ? 'active' : ''} onClick={() => setTab('create')}>Create Payment</button>
          <button className={tab === 'batch' ? 'active' : ''} onClick={() => setTab('batch')}>Batch Upload</button>
          <button className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}>Tracking Dashboard</button>
          <button className={tab === 'static' ? 'active' : ''} onClick={() => setTab('static')}>Static Data</button>
        </nav>
      </header>

      <main>
        {tab === 'create' && <PaymentForm />}
        {tab === 'batch' && <BatchUpload />}
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'static' && <StaticDataView />}
      </main>

      <Notifications />
    </div>
  )
}
