import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.scss'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <h1 className="visually-hidden">Kalkulator darowizn</h1>
    <App />
  </StrictMode>,
)
