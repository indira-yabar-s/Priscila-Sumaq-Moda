import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { BagProvider } from './context/BagContext.tsx'
import { CustomerProvider } from './context/CustomerContext.tsx'
import { StoreProvider } from './context/StoreContext.tsx'
// Tipografias incluidas en la web (no dependen de Google Fonts)
import '@fontsource-variable/manrope'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <CustomerProvider>
          <BagProvider>
            <App />
          </BagProvider>
        </CustomerProvider>
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
)
