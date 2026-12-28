import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'styled-components'
import App from './App.jsx'
import Snowfall from './components/Snowfall.jsx'
import { GlobalStyle } from './styles/GlobalStyle.js'
import { theme } from './styles/theme.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <App />
      <Snowfall />
    </ThemeProvider>
  </StrictMode>,
)
