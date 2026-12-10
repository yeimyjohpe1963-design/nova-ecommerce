import { useReducer, useMemo, useRef } from 'react';
import { SesionContext } from './SesionContext';
import { sesionReducer, estadoInicial, ACCIONES } from './sesionReducer';
import { iniciarSesion, obtenerPerfil, actualizarUsuario } from '../../services/authService';

export function SesionProvider({ children }) {
  const [sesion, dispatch] = useReducer(sesionReducer, estadoInicial);

  const tokenRef = useRef(null);

  const ocupadoRef = useRef(false);

  const valor = useMemo(() => {
    async function entrar(usuario, clave) {
      if (ocupadoRef.current) return;
      ocupadoRef.current = true;
      dispatch({ type: ACCIONES.COMPROBAR });

      try {
        const token = await iniciarSesion(usuario, clave);
        tokenRef.current = token;
        const perfil = await obtenerPerfil(token);
        dispatch({ type: ACCIONES.AUTENTICAR, usuario: perfil });
      } catch (error) {
        tokenRef.current = null;
        dispatch({ type: ACCIONES.FALLAR, tipoError: error.tipo ?? 'servidor' });
      } finally {
        ocupadoRef.current = false;
      }
    }

    function cerrarSesion() {
      tokenRef.current = null;
      dispatch({ type: ACCIONES.CERRAR });
    }

    // Devuelve 'valida' | 'invalida' | 'sin-conexion'
    async function verificarSesion() {
      if (!tokenRef.current) return 'invalida';

      try {
        const perfil = await obtenerPerfil(tokenRef.current);
        dispatch({ type: ACCIONES.AUTENTICAR, usuario: perfil });
        return 'valida';
      } catch (error) {
        if (error.tipo === 'sesion-invalida') {
          tokenRef.current = null;
          dispatch({ type: ACCIONES.FALLAR, tipoError: 'sesion-invalida' });
          return 'invalida';
        }
        // Fallo de red: no se pudo comprobar, pero eso no invalida la sesión.
        return 'sin-conexion';
      }
    }

    async function actualizarPerfil({ nombre, correo }) {
      if (!sesion.usuario?.id || !tokenRef.current) {
        throw new Error('No hay una sesión activa.');
      }

      const actualizado = await actualizarUsuario(sesion.usuario.id, {
        nombre,
        correo,
      });

      dispatch({
        type: ACCIONES.ACTUALIZAR_PERFIL,
        perfil: actualizado,
      });

      return actualizado;
    }

    return {
      estado: sesion.estado,
      usuario: sesion.usuario,
      tipoError: sesion.tipoError,
      entrar,
      cerrarSesion,
      verificarSesion,
      actualizarPerfil,
    };
  }, [sesion]);

  return (
    <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
  );
}
