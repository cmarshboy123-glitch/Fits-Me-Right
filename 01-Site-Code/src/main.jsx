import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { StyleProvider } from './context/StyleContext'
import { WishlistProvider } from './context/WishlistContext'
import { BagProvider } from './context/BagContext'
import { LookBookProvider } from './context/LookBookContext'
import { AuthProvider } from './context/AuthContext'
import { ConsentProvider } from './context/ConsentContext'
import { installAffiliateClicks } from './utils/affiliate'
// Loaded early so the browser's install offer (for Get the FMR app) isn't missed.
import './utils/installApp'
import '@fontsource-variable/inter'
import './index.css'

// After a new deploy, a tab that was open before it can ask for a page file that no
// longer exists. Reload once to pick up the new version instead of showing a blank page.
window.addEventListener('vite:preloadError', () => {
  if (!sessionStorage.getItem('fmr-reloaded-for-update')) {
    sessionStorage.setItem('fmr-reloaded-for-update', '1')
    window.location.reload()
  }
})

// Store links get their affiliate tracking only when clicked, and only with the visitor's consent.
installAffiliateClicks()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ConsentProvider>
      <StyleProvider>
        <WishlistProvider>
          <BagProvider>
            <LookBookProvider>
              <AuthProvider>
                <App />
              </AuthProvider>
            </LookBookProvider>
          </BagProvider>
        </WishlistProvider>
      </StyleProvider>
      </ConsentProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
