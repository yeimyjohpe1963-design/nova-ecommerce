/**
 * Clave exclusiva del proyecto para persistir los favoritos en localStorage.
 * Incluye prefijo de aplicación, dominio funcional y versión de esquema (:v1).
 */
export const CLAVE_FAVORITOS = "nova-ecommerce:favoritos:v1";

/**
 * Comprueba que un registro cumpla la estructura mínima válida de favorito:
 * - id: entero positivo
 * - title: string no vacío
 * - thumbnail: string
 * - price: número finito no negativo
 */
export function esFavoritoValido(valor) {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    return false;
  }

  const { id, title, price, thumbnail } = valor;

  return (
    typeof id === "number" &&
    Number.isInteger(id) &&
    id > 0 &&
    typeof title === "string" &&
    title.trim().length > 0 &&
    typeof price === "number" &&
    Number.isFinite(price) &&
    price >= 0 &&
    typeof thumbnail === "string"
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
export function leerFavoritosAlmacenados(adaptador = obtenerAdaptadorFavoritos()) {
  let contenidoCrudo;

  try {
    contenidoCrudo = adaptador.getItem(CLAVE_FAVORITOS);
  } catch {
    return {
      favoritos: [],
      estado: "almacenamiento-no-disponible",
      aviso:
        "No se pudo acceder al almacenamiento local para restaurar tus favoritos. Puedes seguir usando la lista en memoria durante esta sesión, pero los cambios no quedarán guardados.",
    };
  }

  if (contenidoCrudo === null || contenidoCrudo === undefined) {
    return { favoritos: [], estado: "vacio", aviso: null };
  }

  let datos;
  try {
    datos = JSON.parse(contenidoCrudo);
  } catch {
    return {
      favoritos: [],
      estado: "datos-invalidos",
      aviso:
        "Los datos guardados de favoritos contenían JSON inválido. Se inició con una lista vacía para continuar sin errores.",
    };
  }

  if (!Array.isArray(datos)) {
    return {
      favoritos: [],
      estado: "datos-invalidos",
      aviso:
        "Los datos guardados de favoritos no tienen la estructura esperada (se esperaba una lista). Se inició con una lista vacía.",
    };
  }

  if (datos.length === 0) {
    return { favoritos: [], estado: "vacio", aviso: null };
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
      estado: "datos-invalidos",
      aviso:
        "Ninguno de los registros guardados de favoritos tenía una estructura válida. Se inició con una lista vacía.",
    };
  }

  if (descartados > 0) {
    return {
      favoritos: validos,
      estado: "parcial",
      aviso:
        "Algunos registros guardados tenían un formato incorrecto o repetido y fueron omitidos al restaurar tus favoritos.",
    };
  }

  return { favoritos: validos, estado: "restaurado", aviso: null };
}

export function crearAdaptadorLocalStorage(storage = globalThis?.localStorage ?? null) {
  return {
    getItem(clave) {
      if (!storage || typeof storage.getItem !== "function") {
        throw new Error("localStorage no está disponible.");
      }
      return storage.getItem(clave);
    },
    setItem(clave, valor) {
      if (!storage || typeof storage.setItem !== "function") {
        throw new Error("localStorage no está disponible.");
      }
      storage.setItem(clave, valor);
    },
  };
}

export function crearAdaptadorConFallo(modo = "ambos", adaptadorBase = crearAdaptadorLocalStorage()) {
  return {
    getItem(clave) {
      if (modo === "lectura" || modo === "ambos") {
        throw new Error("Fallo simulado al leer favoritos del almacenamiento local.");
      }
      return adaptadorBase.getItem(clave);
    },
    setItem(clave, valor) {
      if (modo === "escritura" || modo === "ambos") {
        throw new Error("Fallo simulado al guardar favoritos en el almacenamiento local.");
      }
      return adaptadorBase.setItem(clave, valor);
    },
  };
}

export function obtenerModoFalloSimulado() {
  const modosValidos = new Set(["lectura", "escritura", "ambos"]);

  const modoGlobal = globalThis?.__NOVA_FALLO_STORAGE__;
  if (typeof modoGlobal === "string" && modosValidos.has(modoGlobal)) {
    return modoGlobal;
  }

  try {
    const search = globalThis?.location?.search;
    if (search) {
      const modoUrl = new URLSearchParams(search).get("falloStorage");
      if (modoUrl && modosValidos.has(modoUrl)) {
        return modoUrl;
      }
    }
  } catch {
    // Si location.search no es accesible, usamos el adaptador normal.
  }

  return null;
}

export function obtenerAdaptadorFavoritos() {
  const adaptadorReal = crearAdaptadorLocalStorage();

  return {
    getItem(clave) {
      const modoFallo = obtenerModoFalloSimulado();
      if (modoFallo === "lectura" || modoFallo === "ambos") {
        return crearAdaptadorConFallo(modoFallo, adaptadorReal).getItem(clave);
      }
      return adaptadorReal.getItem(clave);
    },
    setItem(clave, valor) {
      const modoFallo = obtenerModoFalloSimulado();
      if (modoFallo === "escritura" || modoFallo === "ambos") {
        return crearAdaptadorConFallo(modoFallo, adaptadorReal).setItem(clave, valor);
      }
      return adaptadorReal.setItem(clave, valor);
    },
  };
}

export function guardarFavoritosAlmacenados(favoritos, adaptador = obtenerAdaptadorFavoritos()) {
  const listaSanitizada = [];
  const idsVistos = new Set();

  for (const item of Array.isArray(favoritos) ? favoritos : []) {
    const normalizado = normalizarFavorito(item);
    if (!normalizado || idsVistos.has(normalizado.id)) {
      continue;
    }
    idsVistos.add(normalizado.id);
    listaSanitizada.push(normalizado);
  }

  try {
    adaptador.setItem(CLAVE_FAVORITOS, JSON.stringify(listaSanitizada));
    return { ok: true, aviso: null };
  } catch {
    return {
      ok: false,
      aviso:
        "No se pudieron guardar los cambios en el almacenamiento local. Puedes seguir añadiendo y retirando favoritos en memoria, pero los cambios no quedarán guardados al recargar.",
    };
  }
}
