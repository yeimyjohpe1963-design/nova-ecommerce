import { formatearUSD } from "../utils/formato";
import BotonFavorito from "../features/favoritos/BotonFavorito";
import BotonComparar from "../features/comparador/BotonComparar";

export default function ProductoCard({
  producto,
  onAnadir,
  onVerProducto,
  prioritaria
}) {
  return (
    <article
      className="producto-card"
      onClick={() => onVerProducto?.(producto)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onVerProducto?.(producto);
        }
      }}
    >
      <div className="producto-card__imagen">
        <img
          src={producto.thumbnail}
          alt={producto.title}
          width="300"
          height="300"
          loading={prioritaria ? 'eager' : 'lazy'}
          fetchPriority={prioritaria ? 'high' : 'auto'}
        />
        <BotonFavorito producto={producto}  />
      </div>

      <div className="producto-card__cuerpo">
        {typeof producto.rating === 'number' && (
          <div className="producto-card__meta">
            <span>{producto.category}</span>
            <span>★ {producto.rating}</span>
          </div>
        )}

        <h3 className="producto-card__titulo">
          {producto.title}
        </h3>

        <p className="producto-card__precio">
          {formatearUSD(producto.price)}
        </p>

        {onAnadir && (
          <button
            type="button"
            className="producto-card__anadir"
            aria-label={`Añadir ${producto.title} al carrito`}
            onClick={(e) => {
              e.stopPropagation();
              onAnadir(producto);
            }}
          >
            Añadir
          </button>
        )}

        <BotonComparar producto={producto} />
      </div>
    </article>
  );
}
