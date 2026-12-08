# NOVA · Ecommerce

Tienda construida de forma acumulativa por varios grupos con React + Vite (JavaScript).
Datos desde [DummyJSON](https://dummyjson.com), una API educativa: las escrituras se simulan y no se persisten.

## Instalación

    npm install
    npm run dev

## Estructura

    src/
    ├── app/          rutas y proveedores
    ├── components/   interfaz compartida
    ├── features/     catalogo, carrito, checkout, detalle, cuenta, favoritos, comparador
    ├── services/     cliente HTTP
    ├── types/        contratos compartidos (JSDoc)
    └── styles/       estilos de la tienda
    docs/             arquitectura y mediciones

## Contratos compartidos

- `src/types/producto.js`: typedef `Producto` y `RespuestaPaginada`.
- `src/services/productosService.js`: `obtenerProductos({ q, limit, skip, signal })`.
- `src/features/catalogo/useCatalogo.js`: `useCatalogo({ q, pagina })` devuelve
  `{ productos, total, cargando, error, reintentar, limit }`.
- `src/features/comparador/useComparador.js`: estado compartido en memoria para comparar hasta 3 productos (`seleccionados`, `cantidad`, `menorPrecio`, `mayorCalificacion`, `avisoLimite`, `agregar`, `retirar`, `alternar`, `limpiar`). Documentación y registro de los 8 casos manuales en [docs/comparador.md](docs/comparador.md).
- `src/features/favoritos/useFavoritos.js`: estado compartido con persistencia local validada bajo la clave `nova-ecommerce:favoritos:v1` (`favoritos`, `cantidad`, `estadoAlmacenamiento`, `aviso`, `esFavorito`, `agregar`, `retirar`, `alternar`, `vaciar`, `descartarAviso`). Documentación, simulación de fallos y registro de los 9 casos en [docs/favoritos.md](docs/favoritos.md).

## Cómo colaborar

1. Haz un fork del repositorio principal y ábrelo en VS Code.
2. Conecta el upstream: `git remote add upstream <URL del repo principal>`.
3. Antes de empezar, actualiza: `git fetch upstream && git merge upstream/main`.
4. Trabaja en una rama propia: `git checkout -b feat/mi-tema`.
5. Al terminar, abre un pull request hacia el repositorio principal.

## Convenciones

- Se usa JavaScript (`.js` / `.jsx`), no TypeScript.
- Los IDs de producto son números y se comparten entre detalle y favoritos.
- No se usan pagos reales ni credenciales reales.
