const BASE_URL = import.meta.env.VITE_CHECKOUT_API_URL;

function crearError(tipo, mensaje){
    const error = new Error(mensaje);
    error.tipo = tipo;
    return error;
}

export async function iniciarSesion(usuario, clave){
    let respuesta;
    try{
        respuesta = await fetch(new URL('/auth/login', BASE_URL), {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                username: usuario.trim(),
                password: clave,
                expiresInMins: 30,
            }),
        });
    } catch{
        throw crearError('red', 'No hay conexión con el servidor. Intenta de nuevo.');
    }

    if (!respuesta.ok){
        if (respuesta.status === 400 || respuesta.status === 401){
            throw crearError('credenciales', 'Usuario o contraseña de prueba incorrectos.');
        }
        throw crearError('servidor', `El servidor no respondió bien (HTTP ${respuesta.status}).`);
    }

    const datos = await respuesta.json();
    if (!datos.accessToken){
        throw crearError('servidor', 'La respuesta de inicio de sesión no trae token.');
    }

    return datos.accessToken;
}

export async function obtenerPerfil(token){
    let respuesta;
    try{
        respuesta = await fetch(new URL('/auth/me', BASE_URL), {
            headers: {'Authorization': `Bearer ${token}`},
        });
    } catch{
        throw crearError('red', 'No hay conexión con el servidor. Intenta de nuevo.');
    }

    if (!respuesta.ok){
        if (respuesta.status === 401){
            throw crearError('sesion-invalida', 'La sesión expiró o no es válida. Vuelve a entrar.');
        }
        throw crearError('servidor', `El servidor no respondió bien (HTTP ${respuesta.status}).`);
    }

    const datos = await respuesta.json();
    // Devolvemos solo lo que se muestra; nunca el token
    return {
        id: datos.id,
        nombre: `${datos.firstName} ${datos.lastName}`.trim(),
        correo: datos.email,
    };
}

export async function actualizarUsuario(id, { nombre, correo }){
    const partes = nombre.trim().split(/\s+/);
    const firstName = partes[0];
    const lastName = partes.slice(1).join(' ');

    let respuesta;
    try{
        respuesta = await fetch(new URL(`/users/${id}`, BASE_URL), {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                firstName,
                lastName,
                email: correo.trim(),
            }),
        });
    } catch{
        throw crearError('red', 'No hay conexión con el servidor. Intenta de nuevo.');
    }

    if (!respuesta.ok){
        if (respuesta.status === 401){
            throw crearError('sesion-invalida', 'La sesión expiró o no es válida. Vuelve a entrar.');
        }
        throw crearError('servidor', `No se pudo actualizar el perfil (HTTP ${respuesta.status}).`);
    }

    const datos = await respuesta.json();
    return {
        id: datos.id ?? id,
        nombre: `${datos.firstName ?? ''} ${datos.lastName ?? ''}`.trim(),
        correo: datos.email ?? correo.trim(),
    };
}
