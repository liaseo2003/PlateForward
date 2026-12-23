import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

// Nobody can log in until #5, so there is nothing to log out of yet.
let app: ReactNode = <App account={null} onLogOut={() => {}} />

// Removed from the published site, because DEV is false there.
if (import.meta.env.DEV) {
  const { PreviewApp } = await import('./preview/PreviewApp.tsx')
  app = <PreviewApp />
}

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>{app}</BrowserRouter>
  </StrictMode>,
)
