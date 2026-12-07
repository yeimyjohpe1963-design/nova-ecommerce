import { useComparador } from './useComparador';

export default function BotonComparar({ producto }) {
  const { estaSeleccionado, alternar } = useComparador();
  const seleccionado = estaSeleccionado(producto.id);

  function manejarClick(e) {
    e.stopPropagation();
    alternar(producto);
  }

  return (
    <button
      type="button"
      className={`boton-comparar ${
        seleccionado ? 'boton-comparar--seleccionado' : ''
      }`}
      onClick={manejarClick}
      aria-pressed={seleccionado}
      aria-label={
        seleccionado
          ? `Quitar ${producto.title} del comparador`
          : `Comparar ${producto.title}`
      }
    >
      {seleccionado ? 'Comparar (seleccionado)' : 'Comparar'}
    </button>
  );
}
