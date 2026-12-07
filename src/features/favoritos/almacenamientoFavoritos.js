/**
 * Clave exclusiva del proyecto para persistir los favoritos en localStorage.
 * Incluye prefijo de aplicación, dominio funcional y versión de esquema (:v1).
 */
export const CLAVE_FAVORITOS = 'nova-ecommerce:favoritos:v1';

/**
 * Comprueba que un registro cumpla la estructura mínima válida de favorito:
 * - id: entero positivo
 * - title: string no vacío
 * - thumbnail: string
 * - price: número finito no negativo
 */
export function esFavoritoValido(valor) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    return false;
  }

  const { id, title, price, thumbnail } = valor;

  return (
    typeof id === 'number' &&
    Number.isInteger(id) &&
    id > 0 &&
    typeof title === 'string' &&
    title.trim().length > 0 &&
    typeof price === 'number' &&
    Number.isFinite(price) &&
    price >= 0 &&
    typeof thumbnail === 'string'
  );
}

/**
 * Extrae únicamente la copia mínima permitida ({ id, title, price, thumbnail }).
 * No guarda credenciales, datos de sesión ni campos innecesarios del catálogo.
 */
export function normalizarFavorito(producto) {
  if (!esFavoritoValido(producto)) {
    return null;
  }

  return {
    id: producto.id,
    title: producto.title.trim(),
    price: producto.price,
    thumbnail: producto.thumbnail,
  };
}

/**
 * Lee, parsea y valida la lista de favoritos desde el almacenamiento.
 * Nunca lanza excepciones hacia la interfaz: siempre devuelve un estado recuperable.
 */
export function leerFavoritosAlmacenados(storage = globalThis?.localStorage) {
  let contenidoCrudo;

  try {
    if (!storage || typeof storage.getItem !== 'function') {
      throw new Error('localStorage no disponible.');
    }
    contenidoCrudo = storage.getItem(CLAVE_FAVORITOS);
  } catch {
    return {
      favoritos: [],
      estado: 'almacenamiento-no-disponible',
      aviso:
        'No se pudo acceder al almacenamiento local para restaurar tus favoritos. Puedes seguir usando la lista en memoria durante esta sesión, pero los cambios no quedarán guardados.',
    };
  }

  if (contenidoCrudo === null || contenidoCrudo === undefined) {
    return { favoritos: [], estado: 'vacio', aviso: null };
  }

  let datos;
  try {
    datos = JSON.parse(contenidoCrudo);
  } catch {
    return {
      favoritos: [],
      estado: 'datos-invalidos',
      aviso:
        'Los datos guardados de favoritos contenían JSON inválido. Se inició con una lista vacía para continuar sin errores.',
    };
  }

  if (!Array.isArray(datos)) {
    return {
      favoritos: [],
      estado: 'datos-invalidos',
      aviso:
        'Los datos guardados de favoritos no tienen la estructura esperada (se esperaba una lista). Se inició con una lista vacía.',
    };
  }

  if (datos.length === 0) {
    return { favoritos: [], estado: 'vacio', aviso: null };
  }

  const validos = [];
  const idsVistos = new Set();
  let descartados = 0;

  for (const registro of datos) {
    const favorito = normalizarFavorito(registro);
    if (!favorito || idsVistos.has(favorito.id)) {
      descartados += 1;
      continue;
    }
    idsVistos.add(favorito.id);
    validos.push(favorito);
  }

  if (validos.length === 0) {
    return {
      favoritos: [],
      estado: 'datos-invalidos',
      aviso:
        'Ninguno de los registros guardados de favoritos tenía una estructura válida. Se inició con una lista vacía.',
    };
  }

  if (descartados > 0) {
    return {
      favoritos: validos,
      estado: 'parcial',
      aviso:
        'Algunos registros guardados tenían un formato incorrecto o repetido y fueron omitidos al restaurar tus favoritos.',
    };
  }

  return { favoritos: validos, estado: 'restaurado', aviso: null };
}