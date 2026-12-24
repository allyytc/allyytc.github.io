import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { installRipple } from './ripple'

installRipple()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import './midnight-spruce.css'

import './theme/palette.css'
import './typography.css'
import './theme/pages.css'
import './theme/about.css'
