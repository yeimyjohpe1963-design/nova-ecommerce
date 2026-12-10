import { useState } from 'react';
import { useSesion } from './useSesion';
import '../../styles/checkout.css';
import './cuenta.css';

const MENSAJES_ERROR = {
  credenciales: 'Usuario o contraseña de prueba incorrectos.',
  'sesion-invalida': 'La sesión expiró o no es válida, vuelve a entrar.',
  red: 'No hay conexión con el servidor, intenta de nuevo.',
  servidor: 'El servidor no respondió bien.',
};

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Cuenta() {
  const { estado, usuario, tipoError, entrar, cerrarSesion, actualizarPerfil } = useSesion();

  const [nombreUsuario, setNombreUsuario] = useState('');
  const [clave, setClave] = useState('');

  // Estado separado para editar el perfil sin alterar el perfil visible hasta guardar
  const [editando, setEditando] = useState(false);
  const [nombreEdicion, setNombreEdicion] = useState('');
  const [correoEdicion, setCorreoEdicion] = useState('');
  const [erroresEdicion, setErroresEdicion] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState('');

  const comprobando = estado === 'comprobando';
  const mensajeError =
    estado === 'error'
      ? MENSAJES_ERROR[tipoError] || MENSAJES_ERROR.servidor
      : null;

  function manejarEnvio(e) {
    e.preventDefault();
    if (comprobando) return;
    entrar(nombreUsuario.trim(), clave);
  }

  function abrirEdicion() {
    if (!usuario) return;
    setNombreEdicion(usuario.nombre);
    setCorreoEdicion(usuario.correo);
    setErroresEdicion({});
    setErrorGuardado('');
    setEditando(true);
  }

  function cancelarEdicion() {
    if (guardando) return;
    setEditando(false);
    setErroresEdicion({});
    setErrorGuardado('');
  }

  async function manejarGuardarPerfil(e) {
    e.preventDefault();
    if (guardando) return;

    const nombreLimpio = nombreEdicion.trim();
    const correoLimpio = correoEdicion.trim();
    const nuevosErrores = {};

    if (!nombreLimpio) {
      nuevosErrores.nombre = 'El nombre es obligatorio.';
    }
    if (!CORREO_VALIDO.test(correoLimpio)) {
      nuevosErrores.correo = 'Escribe un correo válido.';
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErroresEdicion(nuevosErrores);
      return;
    }

    setErroresEdicion({});
    setErrorGuardado('');
    setGuardando(true);

    try {
      await actualizarPerfil({ nombre: nombreLimpio, correo: correoLimpio });
      setEditando(false);
    } catch (error) {
      setErrorGuardado(
        error.message || 'No se pudieron guardar los cambios. Intenta de nuevo.'
      );
    } finally {
      setGuardando(false);
    }
  }

  function manejarCerrarSesion() {
    setEditando(false);
    setErroresEdicion({});
    setErrorGuardado('');
    cerrarSesion();
  }

  if (estado === 'autenticado' && usuario) {
    return (
      <section className="checkout checkout-sesion cuenta" aria-labelledby="cuenta-titulo">
        <h1 id="cuenta-titulo">PERFIL DE PRUEBA</h1>
        <p className="checkout-aviso" role="note">
          Entorno educativo. Estás usando una cuenta ficticia de DummyJSON con
          sesión en memoria; no se muestran credenciales ni tokens.
        </p>

        <div className="checkout-card cuenta-perfil">
          <dl className="cuenta-datos">
            <div>
              <dt>Estado de sesión</dt>
              <dd>
                <span className="cuenta-estado">Autenticado</span>
              </dd>
            </div>
            <div>
              <dt>Nombre</dt>
              <dd>{usuario.nombre}</dd>
            </div>
            <div>
              <dt>Correo ficticio</dt>
              <dd>{usuario.correo}</dd>
            </div>
          </dl>

          {editando ? (
            <form
              className="cuenta-edicion"
              onSubmit={manejarGuardarPerfil}
              noValidate
              aria-busy={guardando}
            >
              <fieldset disabled={guardando} className="checkout-campos">
                <div className="checkout-campo">
                  <label htmlFor="cuenta-editar-nombre">Nombre</label>
                  <input
                    id="cuenta-editar-nombre"
                    name="nombre"
                    type="text"
                    value={nombreEdicion}
                    onChange={(e) => setNombreEdicion(e.target.value)}
                    aria-invalid={Boolean(erroresEdicion.nombre)}
                    aria-describedby={erroresEdicion.nombre ? 'cuenta-editar-nombre-error' : undefined}
                    autoComplete="off"
                  />
                  {erroresEdicion.nombre && (
                    <span
                      id="cuenta-editar-nombre-error"
                      className="checkout-error"
                      role="alert"
                    >
                      {erroresEdicion.nombre}
                    </span>
                  )}
                </div>

                <div className="checkout-campo">
                  <label htmlFor="cuenta-editar-correo">Correo ficticio</label>
                  <input
                    id="cuenta-editar-correo"
                    name="correo"
                    type="email"
                    value={correoEdicion}
                    onChange={(e) => setCorreoEdicion(e.target.value)}
                    aria-invalid={Boolean(erroresEdicion.correo)}
                    aria-describedby={erroresEdicion.correo ? 'cuenta-editar-correo-error' : undefined}
                    autoComplete="off"
                  />
                  {erroresEdicion.correo && (
                    <span
                      id="cuenta-editar-correo-error"
                      className="checkout-error"
                      role="alert"
                    >
                      {erroresEdicion.correo}
                    </span>
                  )}
                </div>
              </fieldset>

              {errorGuardado && (
                <p className="checkout-error cuenta-error" role="alert">
                  {errorGuardado}
                </p>
              )}

              <div className="cuenta-acciones">
                <button
                  type="submit"
                  className="checkout-primario"
                  disabled={guardando}
                >
                  {guardando ? 'Guardando…' : 'Guardar cambios'}
                </button>
                <button
                  type="button"
                  className="cuenta-secundario"
                  onClick={cancelarEdicion}
                  disabled={guardando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="cuenta-acciones">
              <button
                type="button"
                className="cuenta-secundario"
                onClick={abrirEdicion}
              >
                Editar perfil
              </button>
              <button
                type="button"
                className="checkout-primario"
                onClick={manejarCerrarSesion}
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="checkout checkout-sesion cuenta" aria-labelledby="cuenta-titulo">
      <h1 id="cuenta-titulo">CUENTA DE PRUEBA</h1>
      <p className="checkout-aviso" role="note">
        Entorno educativo. Utiliza únicamente una cuenta ficticia de DummyJSON;
        no ingreses datos personales reales.
      </p>

      <form onSubmit={manejarEnvio} aria-busy={comprobando}>
        <fieldset disabled={comprobando} className="checkout-campos">
          <div className="checkout-campo">
            <label htmlFor="cuenta-usuario">Usuario de prueba</label>
            <input
              id="cuenta-usuario"
              name="usuario"
              type="text"
              value={nombreUsuario}
              onChange={(e) => setNombreUsuario(e.target.value)}
              required
              autoComplete="off"
            />
          </div>

          <div className="checkout-campo">
            <label htmlFor="cuenta-clave">Contraseña de prueba</label>
            <input
              id="cuenta-clave"
              name="clave"
              type="password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              required
              autoComplete="off"
            />
          </div>
        </fieldset>

        {mensajeError && (
          <p className="checkout-error cuenta-error" role="alert">
            {mensajeError}
          </p>
        )}

        <button
          type="submit"
          className="checkout-primario"
          disabled={comprobando}
        >
          {comprobando ? 'Comprobando…' : 'Entrar'}
        </button>
      </form>
    </section>
  );
}
