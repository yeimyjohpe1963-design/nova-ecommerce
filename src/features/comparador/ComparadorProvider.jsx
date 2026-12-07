import { useState } from 'react';
import { ComparadorContext, LIMITE_COMPARADOR } from './ComparadorContext';

export function ComparadorProvider({ children }) {
  const [seleccionados, setSeleccionados] = useState([]);
  const [avisoLimite, setAvisoLimite] = useState('');

  const cantidad = seleccionados.length;
  const limiteAlcanzado = cantidad >= LIMITE_COMPARADOR;
  const puedeComparar = cantidad >= 2;

  const precios = seleccionados
    .map((producto) => producto.price)
    .filter((precio) => typeof precio === 'number');
  const menorPrecio = precios.length >= 2 ? Math.min(...precios) : null;

  const calificaciones = seleccionados
    .map((producto) => producto.rating)
    .filter((nota) => typeof nota === 'number');
  const mayorCalificacion =
    calificaciones.length >= 2 ? Math.max(...calificaciones) : null;

  function estaSeleccionado(id) {
    return seleccionados.some((producto) => producto.id === id);
  }

  function agregar(producto) {
    if (estaSeleccionado(producto.id)) {
      return;
    }

    if (seleccionados.length >= LIMITE_COMPARADOR) {
      setAvisoLimite(
        'Puedes comparar hasta tres productos. Retira uno para añadir otro.'
      );
      return;
    }

    setSeleccionados((actual) => [...actual, producto]);
    setAvisoLimite('');
  }

  function retirar(id) {
    setSeleccionados((actual) =>
      actual.filter((producto) => producto.id !== id)
    );
    setAvisoLimite('');
  }

  function alternar(producto) {
    if (estaSeleccionado(producto.id)) {
      retirar(producto.id);
      return;
    }

    agregar(producto);
  }

  function limpiar() {
    setSeleccionados([]);
    setAvisoLimite('');
  }

  const valor = {
    seleccionados,
    cantidad,
    limite: LIMITE_COMPARADOR,
    limiteAlcanzado,
    puedeComparar,
    menorPrecio,
    mayorCalificacion,
    avisoLimite,
    estaSeleccionado,
    agregar,
    retirar,
    alternar,
    limpiar,
  };

  return (
    <ComparadorContext.Provider value={valor}>
      {children}
    </ComparadorContext.Provider>
  );
}
