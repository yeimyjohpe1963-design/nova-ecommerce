import { useEffect, useState } from 'react';
import { formatearUSD } from '../../utils/formato';
import { useCarrito } from '../carrito/useCarrito';
import BotonFavorito from '../favoritos/BotonFavorito';
import { useHistorial } from '../historial/useHistorial';
import './productoIndividual.css';

export default function ProductoIndividual({
  id,
  catalogo = [],
  onVerProducto,
  onVolver,
  onAnadido,
}) {
  const [producto, setProducto] = useState(null);
  const [imagenSeleccionada, setImagenSeleccionada] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const { registrarVisita } = useHistorial();
  const { anadir } = useCarrito();

  useEffect(() => {
    if (!cargando && !error && producto) {
      registrarVisita(producto);
    }
  }, [producto, cargando, error, registrarVisita]);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarProducto() {
      setCargando(true);
      setError('');

      try {
        const response = await fetch(
          `https://dummyjson.com/products/${id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo cargar el producto.');
        }

        const data = await response.json();
        setProducto(data);
        setImagenSeleccionada(data.thumbnail);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    }

    if (id) cargarProducto();

    return () => controller.abort();
  }, [id]);

  const manejarAnadir = () => {
    anadir(producto);
    onAnadido?.();
  };

  if (cargando) {
    return (
      <main className="producto-individual estado">
        Cargando producto...
      </main>
    );
  }

  if (error || !producto) {
    return (
      <main className="producto-individual estado">
        <p>{error || 'Producto no encontrado.'}</p>
        <button onClick={onVolver}>
          Volver al catálogo
        </button>
      </main>
    );
  }

  const imagenes = producto.images?.length
    ? producto.images
    : [producto.thumbnail];

  // Estado derivado: misma categoría, distinto ID, orden original del catálogo, máx 3
  const relacionados = (catalogo || [])
    .filter((item) => item.category === producto.category && item.id !== producto.id)
    .slice(0, 3);

  return (
    <main className="producto-individual">
      <nav className="producto-individual__migas">
        <button onClick={onVolver}>Colección</button>
        <span>/</span>
        <span>{producto.title}</span>
      </nav>

      <section className="producto-individual__contenido">
        <div className="producto-individual__galeria">
          <div className="producto-individual__imagen">
            <img
              src={imagenSeleccionada}
              alt={producto.title}
            />
          </div>

          <div className="producto-individual__miniaturas">
            {imagenes.map((imagen, index) => (
              <button
                key={index}
                className={`producto-individual__miniatura ${
                  imagenSeleccionada === imagen ? 'activa' : ''
                }`}
                onClick={() => setImagenSeleccionada(imagen)}
                aria-label={`Ver imagen ${index + 1}`}
              >
                <img
                  src={imagen}
                  alt={`${producto.title} ${index + 1}`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="producto-individual__informacion">
          <p className="producto-individual__marca">
            {producto.brand || producto.category}
          </p>

          <h1>{producto.title}</h1>

          <p className="producto-individual__valoracion">
            ★ {producto.rating} / 5
            <span>Valoración del catálogo</span>
          </p>

          <p className="producto-individual__precio">
            {formatearUSD(producto.price)}
          </p>

          <p className="producto-individual__descripcion">
            {producto.description}
          </p>

          <p className="producto-individual__stock">
            {producto.stock} unidades disponibles
          </p>

          <button
            className="producto-individual__volver"
            onClick={manejarAnadir}
          >
            Añadir a la bolsa
          </button>

          <BotonFavorito producto={producto} variante="detalle" />

          <div className="producto-individual__servicios">
            <div className="producto-individual__servicio">
              <span>Envío</span>
              <span>{producto.shippingInformation || 'No disponible'}</span>
            </div>

            <div className="producto-individual__servicio">
              <span>Garantía</span>
              <span>{producto.warrantyInformation || 'No disponible'}</span>
            </div>

            <div className="producto-individual__servicio">
              <span>Devoluciones</span>
              <span>{producto.returnPolicy || 'No disponible'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="producto-relacionados" aria-label="Productos relacionados">
        <h2>Productos relacionados</h2>

        {relacionados.length === 0 ? (
          <p>No hay otros productos relacionados disponibles en esta categoría.</p>
        ) : (
          <div className="catalogo-grid">
            {relacionados.map((rel) => (
              <article key={rel.id} className="producto-card">
                <img
                  src={rel.thumbnail}
                  alt={rel.title}
                  className="producto-card__imagen"
                />
                <div className="producto-card__contenido">
                  <span className="producto-card__categoria">{rel.category}</span>
                  <h3>{rel.title}</h3>
                  <p className="producto-card__precio">{formatearUSD(rel.price)}</p>
                  <button
                    type="button"
                    onClick={() => onVerProducto?.(rel)}
                  >
                    Ver detalle
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}