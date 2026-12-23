import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

let app: ReactNode = <App account={null} />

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
