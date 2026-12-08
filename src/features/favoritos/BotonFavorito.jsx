import { useFavoritos } from './useFavoritos';

/**
 * Botón accesible para añadir o retirar un producto de favoritos.
 * Reutilizable en tarjetas del catálogo (variante "icono")
 * y en la vista de detalle del producto (variante "detalle").
 */
export default function BotonFavorito({
  producto,
  variante = 'icono',
  className = '',
}) {
  const { esFavorito, alternar } = useFavoritos();

  if (!producto) return null;

  const activo = esFavorito(producto.id);
  const etiqueta = activo
    ? `Retirar ${producto.title} de favoritos`
    : `Añadir ${producto.title} a favoritos`;

  const manejarClick = (e) => {
    e.stopPropagation();
    alternar(producto);
  };

  const manejarTecla = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.stopPropagation();
    }
  };

  if (variante === 'detalle') {
    return (
      <button
        type="button"
        className={`producto-individual__favorito ${
          activo ? 'producto-individual__favorito--activo' : ''
        } ${className}`.trim()}
        onClick={manejarClick}
        onKeyDown={manejarTecla}
        aria-label={etiqueta}
        aria-pressed={activo}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
            fill={activo ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        {activo ? 'Retirar de favoritos' : 'Guardar en favoritos'}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`producto-card__favorito ${
        activo ? 'producto-card__favorito--activo' : ''
      } ${className}`.trim()}
      onClick={manejarClick}
      onKeyDown={manejarTecla}
      aria-label={etiqueta}
      aria-pressed={activo}
    >
      <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
        <path
          d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
          fill={activo ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}