import { useState, useEffect, lazy, Suspense } from "react";
import Navbar from "../components/Navbar";
import CatalogoVista from "../features/catalogo/CatalogoVista";
import { useCatalogoCompra } from "../features/checkout/useCatalogoCompra";
import Buscador from "../features/catalogo/buscador";
import Paginacion from "../features/catalogo/Paginacion";
import CarritoContador from "../features/carrito/CarritoContador";
import BolsaCompra from "../features/checkout/BolsaCompra";
import { useFavoritos } from "../features/favoritos/useFavoritos";
import Cuenta from "../features/cuenta/Cuenta.jsx";
import { useSesion } from "../features/cuenta/useSesion";
import BarraComparador from "../features/comparador/BarraComparador";
import { useHistorial } from "../features/historial/useHistorial";
import "../styles/catalogo.css";
import "../styles/carrito.css";
import "../features/favoritos/favoritos.css";
import "../features/comparador/comparador.css";
import "../features/historial/historial.css";

// Vistas que no salen al entrar: se descargan solo cuando se abren.
const Checkout = lazy(() => import("../features/checkout/Checkout"));
const ProductoIndividual = lazy(() => import("../features/productoIndividual/productoIndividual.jsx"));
const PanelFavoritos = lazy(() => import("../features/favoritos/PanelFavoritos.jsx"));
const PanelHistorial = lazy(() => import("../features/historial/PanelHistorial.jsx"));
const RegistroMediciones = lazy(() => import("../features/mediciones/RegistroMediciones.jsx"));
const PanelComparador = lazy(() => import("../features/comparador/PanelComparador"));

const RUTAS = {
  catalogo: "/",
  favoritos: "/favoritos",
  historial: "/historial",
  cuenta: "/cuenta",
  mediciones: "/mediciones",
  comparador: "/comparador",
};

function vistaDeRuta(ruta) {
  if (ruta === RUTAS.favoritos) return "favoritos";
  if (ruta === RUTAS.historial) return "historial";
  if (ruta === RUTAS.cuenta) return "cuenta";
  if (ruta === RUTAS.mediciones) return "mediciones";
  if (ruta === RUTAS.comparador) return "comparador";
  return "catalogo";
}

export default function AppCompra() {
  const [texto, setTexto] = useState("");
  const [consulta, setConsulta] = useState("");
  const [pagina, setPagina] = useState(1);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [comprando, setComprando] = useState(false);
  const [pedidoEnCurso, setPedidoEnCurso] = useState(false);
  const [categoria, setCategoria] = useState("accesorios");
  const {
    cantidad: cantidadFavoritos,
    aviso: avisoFavoritos,
    estadoAlmacenamiento: estadoFavoritos,
    descartarAviso: descartarAvisoFavoritos,
  } = useFavoritos();
  const { historial } = useHistorial();
  const { estado: estadoSesion, usuario, verificarSesion } = useSesion();
  // true cuando alguien intentó comprar sin sesión y lo mandamos a iniciarla
  const [compraPendiente, setCompraPendiente] = useState(false);

  const [vista, setVista] = useState(() => vistaDeRuta(window.location.pathname));
  const [vistaAnterior, setVistaAnterior] = useState("catalogo");
  const [productoId, setProductoId] = useState(() => {
    const coincidencia = window.location.pathname.match(/^\/producto\/(\d+)\/?$/);
    return coincidencia ? coincidencia[1] : null;
  });

  const abrirCarrito = () => setCarritoAbierto(true);
  const cerrarCarrito = () => setCarritoAbierto(false);
  const { productos, total, cargando, error, reintentar, limit } = useCatalogoCompra({
    categoria,
    q: consulta,
    pagina,
  });

  useEffect(() => {
    if (!carritoAbierto) return;
    const alPulsar = (e) => {
      if (e.key === "Escape") setCarritoAbierto(false);
    };
    document.addEventListener("keydown", alPulsar);
    return () => document.removeEventListener("keydown", alPulsar);
  }, [carritoAbierto]);

  useEffect(() => {
    function sincronizarRuta() {
      const ruta = window.location.pathname;
      const coincidencia = ruta.match(/^\/producto\/(\d+)\/?$/);
      setProductoId(coincidencia ? coincidencia[1] : null);
      if (!coincidencia) setVista(vistaDeRuta(ruta));
      setCarritoAbierto(false);
    }
    window.addEventListener("popstate", sincronizarRuta);
    return () => window.removeEventListener("popstate", sincronizarRuta);
  }, []);

  function irColeccion(destino = "catalogo") {
    const ruta = RUTAS[destino] ?? "/";
    if (window.location.pathname !== ruta) window.history.pushState({}, "", ruta);
    if (destino !== "cuenta") setCompraPendiente(false);
    setVista(destino);
    setProductoId(null);
    window.scrollTo(0, 0);
  }

  function abrirProducto(producto) {
    setVistaAnterior(vista);
    window.history.pushState({}, "", `/producto/${producto.id}`);
    setProductoId(String(producto.id));
    window.scrollTo(0, 0);
  }

  function abrirFavoritos() {
    if (comprando) return;
    cerrarCarrito();
    irColeccion(vista === "favoritos" && !productoId ? "catalogo" : "favoritos");
  }

  function abrirHistorial() {
    if (comprando) return;
    cerrarCarrito();
    irColeccion(vista === "historial" && !productoId ? "catalogo" : "historial");
  }

  function abrirMediciones() {
    if (comprando) return;
    cerrarCarrito();
    irColeccion("mediciones");
  }

  function abrirCuenta() {
    if (comprando) return;
    cerrarCarrito();
    irColeccion("cuenta");
  }

  function abrirComparador() {
    if (comprando) return;
    cerrarCarrito();
    irColeccion(vista === "comparador" && !productoId ? "catalogo" : "comparador");
  }

  function volverCatalogo() {
    irColeccion(vistaAnterior);
  }

  function buscar(e) {
    e.preventDefault();
    if (comprando) return;
    irColeccion();
    setPagina(1);
    setConsulta(texto.trim());
  }

  function limpiarBusqueda() {
    setTexto("");
    setConsulta("");
    setPagina(1);
  }

  function cambiarPagina(nuevaPagina) {
    if (nuevaPagina >= 1 && nuevaPagina <= Math.ceil(total / limit)) {
      setPagina(nuevaPagina);
    }
  }

  async function continuarCompra() {
    cerrarCarrito();
    const resultado = estadoSesion === "autenticado" ? await verificarSesion() : "invalida";

    if (resultado === "invalida") {
      irColeccion("cuenta");
      setCompraPendiente(true);
      return;
    }

    irColeccion();
    setComprando(true);
  }

  function retomarCompra() {
    setCompraPendiente(false);
    irColeccion();
    setComprando(true);
  }

  function cambiarCategoria(id) {
    if (pedidoEnCurso) return;
    setCategoria(id);
    limpiarBusqueda();
    cerrarCarrito();
    setComprando(false);
    irColeccion();
  }

  return (
    <>
      <Navbar
        categoriaActiva={categoria}
        onMediciones={comprando ? null : abrirMediciones}
        onCategoria={cambiarCategoria}
        buscador={
          <Buscador
            texto={texto}
            consulta={consulta}
            onTextoChange={setTexto}
            onBuscar={buscar}
            onLimpiar={limpiarBusqueda}
            enNavbar
          />
        }
        acciones={
          <>
            <button
              type="button"
              className={`favoritos-boton ${vista === "favoritos" && !productoId && !comprando ? "favoritos-boton--activo" : ""}`}
              onClick={abrirFavoritos}
              disabled={comprando}
              aria-label={`Ver favoritos, ${cantidadFavoritos} productos`}
            >
              <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
                <path
                  d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <span>Favoritos</span>
              <span className="favoritos-boton__numero">{cantidadFavoritos}</span>
            </button>

            <button
              type="button"
              className={`favoritos-boton ${vista === "historial" && !productoId && !comprando ? "favoritos-boton--activo" : ""}`}
              onClick={abrirHistorial}
              disabled={comprando}
              aria-label={`Ver historial, ${historial.length} productos`}
            >
              <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
                <path
                  d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Historial</span>
              <span className="favoritos-boton__numero">{historial.length}</span>
            </button>

            <button
              type="button"
              className={`favoritos-boton ${vista === "cuenta" && !productoId && !comprando ? "favoritos-boton--activo" : ""}`}
              onClick={abrirCuenta}
              disabled={comprando}
              aria-label={estadoSesion === "autenticado" ? `Cuenta de ${usuario.nombre}` : "Iniciar sesión"}
            >
              <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
                <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M4 21a8 8 0 0 1 16 0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span>{estadoSesion === "autenticado" ? usuario.nombre.split(" ")[0] : "Cuenta"}</span>
            </button>

            <CarritoContador
              onAbrir={() => {
                if (!comprando) abrirCarrito();
              }}
            />
          </>
        }
      />
      {!comprando && (
        <BarraComparador vistaActiva={vista === "comparador" && !productoId} onAbrirComparador={abrirComparador}>
          <button
            type="button"
            className={`comparador-barra__enlace ${
              vista === "favoritos" && !productoId ? "comparador-barra__enlace--activo" : ""
            }`}
            onClick={abrirFavoritos}
            aria-current={vista === "favoritos" && !productoId ? "page" : undefined}
          >
            Favoritos ({cantidadFavoritos})
          </button>
        </BarraComparador>
      )}
      {!comprando && avisoFavoritos && (vista !== "favoritos" || Boolean(productoId)) && (
        <div className="favoritos-aviso-global">
          <div
            className={`favoritos__aviso ${
              estadoFavoritos === "almacenamiento-no-disponible"
                ? "favoritos__aviso--error"
                : "favoritos__aviso--advertencia"
            }`}
            role="alert"
          >
            <p>{avisoFavoritos}</p>
            <button
              type="button"
              className="favoritos__aviso-cerrar"
              onClick={descartarAvisoFavoritos}
              aria-label="Cerrar aviso de favoritos"
            >
              Cerrar aviso
            </button>
          </div>
        </div>
      )}
      <Suspense fallback={<p className="cargando">Cargando…</p>}>
        {comprando && estadoSesion === "autenticado" ? (
          <Checkout
            usuarioId={usuario.id}
            onEnvioCambio={setPedidoEnCurso}
            onVolver={() => {
              setComprando(false);
              irColeccion();
            }}
          />
        ) : (
          <main className="tienda">
            {productoId ? (
              <ProductoIndividual
                id={productoId}
                catalogo={productos}
                onVerProducto={abrirProducto}
                onVolver={volverCatalogo}
                onAnadido={abrirCarrito}
              />
            ) : vista === "favoritos" ? (
              <PanelFavoritos onVerProducto={abrirProducto} onExplorar={() => irColeccion("catalogo")} />
            ) : vista === "historial" ? (
              <PanelHistorial onVerProducto={abrirProducto} onExplorar={() => irColeccion("catalogo")} />
            ) : vista === "mediciones" ? (
              <RegistroMediciones />
            ) : vista === "comparador" ? (
              <PanelComparador onExplorar={() => irColeccion("catalogo")} />
            ) : vista === "cuenta" ? (
              <>
                {compraPendiente && estadoSesion !== "autenticado" && (
                  <p className="checkout-aviso cuenta-pendiente" role="status">
                    Inicia sesión con la cuenta de prueba para continuar con tu compra.
                  </p>
                )}
                <Cuenta />
                {compraPendiente && estadoSesion === "autenticado" && (
                  <div className="cuenta-pendiente">
                    <button type="button" className="checkout-primario" onClick={retomarCompra}>
                      Continuar con la compra
                    </button>
                  </div>
                )}
              </>
            ) : (
              <CatalogoVista
                productos={productos}
                total={total}
                cargando={cargando}
                error={error}
                consulta={consulta}
                onReintentar={reintentar}
                onLimpiar={limpiarBusqueda}
                onAnadido={abrirCarrito}
                onVerProducto={abrirProducto}
                cantidadSkeletons={limit}
                paginacion={
                  !cargando && !error && productos.length > 0 ? (
                    <Paginacion
                      pagina={pagina}
                      total={total}
                      limit={limit}
                      onCambiarPagina={cambiarPagina}
                      deshabilitada={cargando}
                    />
                  ) : null
                }
              />
            )}
          </main>
        )}
      </Suspense>
      {carritoAbierto && (
        <div
          className="carrito-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarCarrito();
          }}
        >
          <div
            className="carrito-panel checkout-carrito-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Carrito de compras"
          >
            <BolsaCompra onCerrar={cerrarCarrito} onComprar={continuarCompra} />
          </div>
        </div>
      )}
    </>
  );
}