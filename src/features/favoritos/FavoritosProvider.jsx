import { useCallback, useMemo, useState } from 'react';
import { FavoritosContext } from './FavoritosContext.js';
import {
  leerFavoritosAlmacenados,
  normalizarFavorito,
} from './almacenamientoFavoritos';

/**
 * Lee y valida el almacenamiento una única vez antes del primer render
 * (inicialización perezosa). Así el estado arranca hidratado y versionEscritura en 0.
 */
function crearEstadoInicial() {
  const lectura = leerFavoritosAlmacenados();

  return {
    favoritos: lectura.favoritos,
    estadoAlmacenamiento: lectura.estado,
    aviso: lectura.aviso,
    versionEscritura: 0,
  };
}

export function FavoritosProvider({ children }) {
  // Restauración validada inicial y estado en memoria
  const [estado, setEstado] = useState(crearEstadoInicial);

  const agregar = useCallback((producto) => {
    const favorito = normalizarFavorito(producto);
    if (!favorito) return;

    setEstado((actual) => {
      if (actual.favoritos.some((item) => item.id === favorito.id)) {
        return actual;
      }

      return {
        ...actual,
        favoritos: [...actual.favoritos, favorito],
        versionEscritura: actual.versionEscritura + 1,
      };
    });
  }, []);

  const retirar = useCallback((id) => {
    const idNumerico = Number(id);
    if (!Number.isInteger(idNumerico) || idNumerico <= 0) return;

    setEstado((actual) => {
      const siguientes = actual.favoritos.filter((item) => item.id !== idNumerico);
      if (siguientes.length === actual.favoritos.length) {
        return actual;
      }

      return {
        ...actual,
        favoritos: siguientes,
        versionEscritura: actual.versionEscritura + 1,
      };
    });
  }, []);

  const alternar = useCallback((producto) => {
    const favorito = normalizarFavorito(producto);
    if (!favorito) return;

    setEstado((actual) => {
      const existe = actual.favoritos.some((item) => item.id === favorito.id);

      return {
        ...actual,
        favoritos: existe
          ? actual.favoritos.filter((item) => item.id !== favorito.id)
          : [...actual.favoritos, favorito],
        versionEscritura: actual.versionEscritura + 1,
      };
    });
  }, []);

  const vaciar = useCallback(() => {
    setEstado((actual) => {
      if (actual.favoritos.length === 0) {
        return actual;
      }

      return {
        ...actual,
        favoritos: [],
        versionEscritura: actual.versionEscritura + 1,
      };
    });
  }, []);

  const descartarAviso = useCallback(() => {
    setEstado((actual) => {
      if (!actual.aviso) return actual;
      return { ...actual, aviso: null };
    });
  }, []);

  const esFavorito = useCallback(
    (id) => {
      const idNumerico = Number(id);
      if (!Number.isInteger(idNumerico) || idNumerico <= 0) return false;
      return estado.favoritos.some((item) => item.id === idNumerico);
    },
    [estado.favoritos]
  );

  // Dato derivado calculado en cada renderizado (sin estado duplicado)
  const cantidad = estado.favoritos.length;

  const valor = useMemo(
    () => ({
      favoritos: estado.favoritos,
      cantidad,
      cantidadFavoritos: cantidad,
      estadoAlmacenamiento: estado.estadoAlmacenamiento,
      aviso: estado.aviso,
      esFavorito,
      agregar,
      retirar,
      alternar,
      alternarFavorito: alternar,
      vaciar,
      vaciarFavoritos: vaciar,
      descartarAviso,
    }),
    [
      estado.favoritos,
      estado.estadoAlmacenamiento,
      estado.aviso,
      cantidad,
      esFavorito,
      agregar,
      retirar,
      alternar,
      vaciar,
      descartarAviso,
    ]
  );

  return (
    <FavoritosContext.Provider value={valor}>
      {children}
    </FavoritosContext.Provider>
  );
}