import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/AppCompra'
import "./styles/Navbar.css"
import { CarritoProvider } from './features/carrito/CarritoProvider'
import { FavoritosProvider } from './features/favoritos/favoritosContext.jsx'
import { SesionProvider } from './features/cuenta/SesionProvider'
import { ComparadorProvider } from './features/comparador/ComparadorProvider'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SesionProvider>
      <FavoritosProvider>
        <ComparadorProvider>
          <CarritoProvider>
            <App />
          </CarritoProvider>
        </ComparadorProvider>
      </FavoritosProvider>
    </SesionProvider>
  </StrictMode>,
)