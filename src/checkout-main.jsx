import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './styles/Navbar.css';
import { CarritoProvider } from './features/carrito/CarritoProvider';
import { FavoritosProvider } from './features/favoritos/favoritosContext.jsx';
import { SesionProvider } from './features/cuenta/SesionProvider';
import { ComparadorProvider } from './features/comparador/ComparadorProvider';
import AppCompra from './app/AppCompra';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SesionProvider>
      <FavoritosProvider>
        <ComparadorProvider>
          <CarritoProvider><AppCompra /></CarritoProvider>
        </ComparadorProvider>
      </FavoritosProvider>
    </SesionProvider>
  </StrictMode>
);
