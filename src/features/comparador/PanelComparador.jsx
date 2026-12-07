import { formatearUSD } from '../../utils/formato';
import { useComparador } from './useComparador';

function obtenerDisponibilidad(stock) {
  if (typeof stock !== 'number') {
    return { texto: 'No informada', disponible: false };
  }

  if (stock > 0) {
    return { texto: 'Disponible', disponible: true };
  }

  return { texto: 'Sin disponibilidad', disponible: false };
}

export default function PanelComparador({ onExplorar }) {
  const {
    seleccionados,
    cantidad,
    limite,
    menorPrecio,
    mayorCalificacion,
    retirar,
    limpiar,
  } = useComparador();

  const descripcion =
    cantidad < 2
      ? `${cantidad} de ${limite} productos seleccionados. Selecciona al menos dos productos en el catálogo para comparar.`
      : `${cantidad} de ${limite} productos seleccionados. Compara precio, calificación y disponibilidad antes de elegir.`;

  return (
    <section className="comparador" aria-labelledby="comparador-titulo">
      <header className="comparador__cabecera">
        <div>
          <h1 id="comparador-titulo" className="comparador__titulo">
            COMPARA TU SELECCIÓN
          </h1>
          <p className="comparador__descripcion">{descripcion}</p>
          <button
            type="button"
            className="comparador__volver"
            onClick={onExplorar}
          >
            Seguir explorando el catálogo
          </button>
        </div>

        <button
          type="button"
          className="comparador__limpiar"
          onClick={limpiar}
          disabled={cantidad === 0}
        >
          Limpiar selección
        </button>
      </header>

      {cantidad > 0 && (
        <div className="comparador__bloque">
          <p className="comparador__subtitulo">Productos seleccionados</p>

          <div className="comparador__tabla-contenedor">
            <table className="comparador__tabla">
              <thead>
                <tr>
                  <th scope="col" className="comparador__col-etiqueta">
                    Característica
                  </th>
                  {seleccionados.map((producto) => (
                    <th
                      key={producto.id}
                      scope="col"
                      className="comparador__col-producto"
                    >
                      <div className="comparador__producto-cabecera">
                        <img
                          src={producto.thumbnail}
                          alt={producto.title}
                          width="96"
                          height="96"
                        />
                        <span className="comparador__producto-nombre">
                          {producto.title}
                        </span>
                        <button
                          type="button"
                          className="comparador__retirar"
                          onClick={() => retirar(producto.id)}
                          aria-label={`Retirar ${producto.title} del comparador`}
                        >
                          Retirar
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                <tr>
                  <th scope="row">Precio</th>
                  {seleccionados.map((producto) => {
                    const esMenorPrecio =
                      menorPrecio !== null && producto.price === menorPrecio;

                    return (
                      <td key={producto.id}>
                        <div className="comparador__celda">
                          <span>{formatearUSD(producto.price)}</span>
                          {esMenorPrecio && (
                            <span className="comparador__destacado">
                              Menor precio
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <th scope="row">Calificación</th>
                  {seleccionados.map((producto) => {
                    const tieneNota = typeof producto.rating === 'number';
                    const esMayorCalificacion =
                      mayorCalificacion !== null &&
                      tieneNota &&
                      producto.rating === mayorCalificacion;

                    return (
                      <td key={producto.id}>
                        <div className="comparador__celda">
                          <span>
                            {tieneNota
                              ? `${producto.rating} / 5`
                              : 'Sin calificación'}
                          </span>
                          {esMayorCalificacion && (
                            <span className="comparador__destacado">
                              Mayor calificación
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <th scope="row">Categoría</th>
                  {seleccionados.map((producto) => (
                    <td key={producto.id}>
                      {producto.category || 'Sin categoría'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row">Disponibilidad</th>
                  {seleccionados.map((producto) => {
                    const estado = obtenerDisponibilidad(producto.stock);

                    return (
                      <td key={producto.id}>
                        <span
                          className={
                            estado.disponible
                              ? 'comparador__disponible'
                              : 'comparador__agotado'
                          }
                        >
                          {estado.texto}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
