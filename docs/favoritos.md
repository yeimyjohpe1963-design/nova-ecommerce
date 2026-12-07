# Favoritos y persistencia local en React (Tema 9)

## Comandos para ejecutar en local

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5174`.

## Arquitectura del módulo y división de aportes

- `src/features/favoritos/almacenamientoFavoritos.js`:
  - **Estudiante 1 (lectura validada):** clave `CLAVE_FAVORITOS`, validación de estructura mínima (`esFavoritoValido`, `normalizarFavorito`) y lectura segura (`leerFavoritosAlmacenados`).
  - **Estudiante 2 (escritura y manejo de fallos):** adaptador de almacenamiento (`crearAdaptadorLocalStorage`, `crearAdaptadorConFallo`, `obtenerAdaptadorFavoritos`) y escritura segura (`guardarFavoritosAlmacenados`).
- `src/features/favoritos/FavoritosContext.js`, `FavoritosProvider.jsx` y `useFavoritos.js`: estado compartido, restauración perezosa inicial, acciones sin duplicados, contador derivado `cantidad` y `useEffect` de escritura protegido con `versionEscritura`.
- `src/features/favoritos/BotonFavorito.jsx` (**Estudiante 1**): botón accesible con teclado en tarjetas y detalle.
- `src/features/favoritos/PanelFavoritos.jsx` (**Estudiante 2**): panel de favoritos con imagen, nombre, precio de referencia local, botón `Retirar`, `Vaciar favoritos`, estado vacío `"No tienes favoritos"` y avisos accesibles (`role="alert"`).

## Clave exclusiva y formato almacenado

```text
nova-ecommerce:favoritos:v1
```

**Por qué se eligió esta clave:**
1. Prefijo `nova-ecommerce:` para evitar colisiones con otros proyectos en `localhost:5174`.
2. Dominio `:favoritos` para aislar el módulo de futuros datos locales.
3. Versión `:v1` para no leer objetos completos sin validar de etapas previas (`nova-favoritos`) y permitir evolucionar el formato.

### Formato JSON mínimo

```json
[
  {
    "id": 99,
    "title": "Amazon Echo Plus",
    "price": 99.99,
    "thumbnail": "<URL de miniatura entregada por DummyJSON>"
  }
]
```

**Reglas de validación:** raíz `Array`, `id` entero positivo, `title` string no vacío, `price` numérico finito ≥ 0, `thumbnail` string, sin IDs duplicados y sin credenciales ni datos personales.

## Productos de prueba recomendados (DummyJSON · Accesorios pág. 1)

| Orden | Producto | ID | Precio (USD) |
| --- | --- | --- | --- |
| 1 | Amazon Echo Plus | 99 | `$99.99` |
| 2 | Apple Airpods | 100 | `$129.99` |
| 3 | Apple AirPods Max Silver | 101 | `$549.99` |

## Registro de los casos de comprobación (Parte 1 · Restauración y validación)

| # | Caso de comprobación | Procedimiento | Resultado observado |
| --- | --- | --- | --- |
| 1 | Añadir 3 productos y comprobar contador, orden y panel | Marcar IDs 99, 100 y 101 y abrir `Favoritos (3)`. | Contador sincronizado (`3`), orden conservado, solo copia mínima en `localStorage`, imagen/nombre/precio/`Retirar` visibles. |
| 2 | Evitar duplicados | Interactuar con ID 99 ya marcado y probar deduplicación. | `aria-pressed="true"`, sin duplicados en panel ni en almacenamiento. |
| 3 | Cambiar búsqueda y página | Pasar a pág. 2 y buscar `"MagSafe"`. | `Favoritos (3)` y los 3 productos se conservan intactos. |
| 4 | Recargar sin sobrescribir con `[]` | Recargar (`F5`) con 3 favoritos guardados. | Se restauran los 3 en orden; `versionEscritura === 0` evita sobrescritura inicial. |
| 7 | JSON inválido y estructura incorrecta | Probar `{json-roto` y `{"invalido":true}` en `nova-ecommerce:favoritos:v1` y recargar. | Aviso claro (`role="alert"`), cero errores fatales y lista vacía `"No tienes favoritos"`. |