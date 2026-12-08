import { useMemo, useState } from "react";
import { formatearUSD } from "../../utils/formato";
import { useFavoritos } from "./useFavoritos";
import "./favoritos.css";

export default function PanelFavoritos({ onVerProducto, onExplorar, mostrarAviso = true }) {
  const { favoritos, cantidad, aviso, estadoAlmacenamiento, retirar, vaciar, descartarAviso } = useFavoritos();

  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState("original");
  const [precioMaximo, setPrecioMaximo] = useState("");

  const tieneFiltros =
    busqueda.trim() !== "" || orden !== "original" || (precioMaximo !== "" && Number(precioMaximo) > 0);

  const favoritosVisibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const limitePrecio = Number(precioMaximo);
    const aplicarLimite = precioMaximo !== "" && Number.isFinite(limitePrecio) && limitePrecio > 0;

    let resultado = favoritos.filter((producto) => {
      const coincideBusqueda = !termino || producto.title.toLowerCase().includes(termino);
      const coincidePrecio = !aplicarLimite || producto.price <= limitePrecio;
      return coincideBusqueda && coincidePrecio;
    });

    if (orden === "menor") {
      resultado = [...resultado].sort((a, b) => a.price - b.price);
    } else if (orden === "mayor") {
      resultado = [...resultado].sort((a, b) => b.price - a.price);
    } else if (orden === "nombre") {
      resultado = [...resultado].sort((a, b) => a.title.localeCompare(b.title));
    }

    return resultado;
  }, [favoritos, busqueda, orden, precioMaximo]);

  const restablecerFiltros = () => {
    setBusqueda("");
    setOrden("original");
    setPrecioMaximo("");
  };

  const esErrorAlmacenamiento = estadoAlmacenamiento === "almacenamiento-no-disponible";

  return (
    <section className="favoritos" aria-labelledby="favoritos-titulo">
      <div className="favoritos__accion">
        <button type="button" className="favoritos__vaciar" onClick={vaciar} disabled={cantidad === 0}>
          Vaciar favoritos
        </button>

        {onExplorar && (
          <button type="button" className="favoritos__explorar" onClick={onExplorar}>
            Seguir explorando el catálogo
          </button>
        )}
      </div>

      {mostrarAviso && aviso && (
        <div
          className={`favoritos__aviso ${
            esErrorAlmacenamiento ? "favoritos__aviso--error" : "favoritos__aviso--advertencia"
          }`}
          role="alert"
        >
          <p>{aviso}</p>
          <button
            type="button"
            className="favoritos__aviso-cerrar"
            onClick={descartarAviso}
            aria-label="Cerrar aviso de favoritos"
          >
            Cerrar aviso
          </button>
        </div>
      )}

      <header className="favoritos__cabecera">
        <div>
          <h1 id="favoritos-titulo">TUS FAVORITOS</h1>
          <p className="favoritos__nota">
            Lista local de este navegador. Los precios guardados son una referencia local y no sustituyen los precios
            vigentes del carrito.
          </p>
        </div>

        <p className="favoritos__conteo" aria-live="polite">
          {tieneFiltros
            ? `${favoritosVisibles.length} de ${cantidad} ${cantidad === 1 ? "producto" : "productos"}`
            : `${cantidad} ${cantidad === 1 ? "producto" : "productos"}`}
        </p>
      </header>

      {cantidad > 0 && (
        <>
          <div className="favoritos__filtros">
            <div className="favoritos__busqueda">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="m15 15 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>

              <input
                type="search"
                aria-label="Filtrar favoritos por nombre"
                placeholder="¿Qué estás buscando?"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <label className="favoritos__campo">
              <span>Ordenar</span>
              <select value={orden} onChange={(e) => setOrden(e.target.value)}>
                <option value="original">Selección original</option>
                <option value="menor">Precio: menor a mayor</option>
                <option value="mayor">Precio: mayor a menor</option>
                <option value="nombre">Nombre</option>
              </select>
            </label>

            <label className="favoritos__campo">
              <span>Precio máximo (USD)</span>
              <input
                type="number"
                min="0"
                placeholder="Sin límite"
                value={precioMaximo}
                onChange={(e) => setPrecioMaximo(e.target.value)}
              />
            </label>
          </div>

          <div className="favoritos__ayuda">
            <div className="favoritos__precio-ayuda">
              <span>Sin límite de precio. 0 o vacío desactiva el límite.</span>

              {precioMaximo !== "" && Number(precioMaximo) > 0 && (
                <button type="button" onClick={() => setPrecioMaximo("")}>
                  Quitar límite de precio
                </button>
              )}
            </div>

            {tieneFiltros && (
              <button type="button" onClick={restablecerFiltros}>
                Restablecer filtros
              </button>
            )}
          </div>
        </>
      )}

      {cantidad === 0 ? (
        <div className="favoritos__vacio" role="status">
          <h2>No tienes favoritos</h2>
          <p>Marca productos con el corazón en el catálogo para conservarlos en este navegador.</p>
          {onExplorar && (
            <button type="button" className="favoritos__boton-primario" onClick={onExplorar}>
              Explorar catálogo
            </button>
          )}
        </div>
      ) : favoritosVisibles.length === 0 ? (
        <div className="favoritos__vacio" role="status">
          <h2>No hay coincidencias por ahora.</h2>
          <p>No tienes favoritos que coincidan con estos filtros.</p>
          <button type="button" className="favoritos__boton-primario" onClick={restablecerFiltros}>
            Restablecer filtros
          </button>
        </div>
      ) : (
        <ul className="catalogo-grid favoritos__grid" aria-label="Lista de productos favoritos">
          {favoritosVisibles.map((producto) => (
            <li key={producto.id} className="favorito-item">
              <article className="favorito-item__tarjeta">
                <div className="favorito-item__imagen">
                  <img src={producto.thumbnail} alt={producto.title} width="300" height="300" loading="lazy" />
                </div>

                <div className="favorito-item__cuerpo">
                  <h2 className="favorito-item__titulo">{producto.title}</h2>
                  <p className="favorito-item__precio">{formatearUSD(producto.price)}</p>

                  <div className="favorito-item__acciones">
                    {onVerProducto && (
                      <button
                        type="button"
                        className="favorito-item__detalle"
                        onClick={() => onVerProducto(producto)}
                        aria-label={`Ver detalle de ${producto.title}`}
                      >
                        Ver detalle
                      </button>
                    )}

                    <button
                      type="button"
                      className="favorito-item__retirar"
                      onClick={() => retirar(producto.id)}
                      aria-label={`Retirar ${producto.title} de favoritos`}
                    >
                      Retirar
                    </button>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
