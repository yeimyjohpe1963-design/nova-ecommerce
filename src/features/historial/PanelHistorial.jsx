import { useHistorial } from "./useHistorial";
import { formatearUSD } from "../../utils/formato";

export default function PanelHistorial({ onVerProducto, onExplorar }) {
  const { historial, limpiarHistorial } = useHistorial();

  return (
    <section className="favoritos-panel" aria-label="Historial de productos vistos">
      <header className="favoritos-panel__cabecera">
        <div>
          <h2>Historial reciente</h2>
          <p>
            {historial.length === 0
              ? "0 productos vistos en esta sesión"
              : `Mostrando ${historial.length} de máximo 6 productos vistos`}
          </p>
        </div>

        {historial.length > 0 && (
          <button type="button" className="favoritos-panel__limpiar" onClick={limpiarHistorial}>
            Borrar historial
          </button>
        )}
      </header>

      {historial.length === 0 ? (
        <div className="estado-vacio">
          <p>Aún no has visitado ningún producto.</p>
          <button type="button" onClick={onExplorar}>
            Explorar catálogo
          </button>
        </div>
      ) : (
        <div className="catalogo-grid">
          {historial.map((producto) => (
            <article key={producto.id} className="producto-card">
              {(producto.thumbnail || producto.image || producto.imagen) && (
                <img
                  src={producto.thumbnail || producto.image || producto.imagen}
                  alt={producto.title || producto.name || producto.nombre}
                  className="producto-card__imagen"
                />
              )}

              <div className="producto-card__contenido">
                <span className="producto-card__categoria">
                  {producto.category || producto.categoria}
                </span>
                <h3>{producto.title || producto.name || producto.nombre}</h3>
                {(producto.price != null || producto.precio != null) && (
                  <p className="producto-card__precio">
                    {formatearUSD(producto.price ?? producto.precio)}
                  </p>
                )}

                <button type="button" onClick={() => onVerProducto(producto)}>
                  Ver detalle
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}