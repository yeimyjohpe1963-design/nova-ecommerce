export const ACCIONES = {
  COMPROBAR:         'sesion/comprobar',  
  AUTENTICAR:        'sesion/autenticar',  
  ACTUALIZAR_PERFIL: 'sesion/actualizar-perfil',
  FALLAR:            'sesion/fallar',     
  CERRAR:            'sesion/cerrar',      
};

export const estadoInicial = { estado: 'invitado', usuario: null, tipoError: null };

export function sesionReducer(estado, accion) {
  switch (accion.type) {
    case ACCIONES.COMPROBAR:
      return { estado: 'comprobando', usuario: null, tipoError: null };

    case ACCIONES.AUTENTICAR:
      return { estado: 'autenticado', usuario: accion.usuario, tipoError: null };

    case ACCIONES.ACTUALIZAR_PERFIL:
      if (estado.estado !== 'autenticado' || !estado.usuario) return estado;
      return {
        ...estado,
        usuario: {
          ...estado.usuario,
          nombre: accion.perfil.nombre,
          correo: accion.perfil.correo,
        },
      };

    case ACCIONES.FALLAR:
      return { estado: 'error', usuario: null, tipoError: accion.tipoError };

    case ACCIONES.CERRAR:
      return estadoInicial;

    default:
      return estado;
  }
}