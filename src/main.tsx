import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { registerOfflineServiceWorker } from './lib/offlineCache'
import './index.css'

registerOfflineServiceWorker()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
