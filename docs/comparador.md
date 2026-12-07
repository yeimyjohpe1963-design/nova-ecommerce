# Comparador interactivo de productos (Tema 8)

## Comandos para ejecutar en local

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5174`.

## Arquitectura del módulo

- `src/features/comparador/ComparadorContext.js`: contexto y constante de límite (`LIMITE_COMPARADOR = 3`).
- `src/features/comparador/ComparadorProvider.jsx`: estado compartido en memoria (`seleccionados`, `avisoLimite`), acciones (`agregar`, `retirar`, `alternar`, `limpiar`) y datos derivados calculados en el renderizado (`cantidad`, `limiteAlcanzado`, `puedeComparar`, `menorPrecio`, `mayorCalificacion`).
- `src/features/comparador/useComparador.js`: hook para consumir el contexto desde cualquier componente.
- `src/features/comparador/BotonComparar.jsx`: control reutilizable en cada tarjeta (`Comparar` / `Comparar (seleccionado)`).
- `src/features/comparador/BarraComparador.jsx`: barra estática debajo de la navegación con el acceso `Comparador (0/3)` a `(3/3)` y aviso cuando se alcanza el límite.
- `src/features/comparador/PanelComparador.jsx`: vista comparativa con estado vacío, tabla con 1, 2 o 3 productos (invitando a añadir otro cuando hay menos de 2), botón `Limpiar selección`, botón `Retirar` por producto, destacados simples de `Menor precio` y `Mayor calificación`, y disponibilidad por stock.
- `src/features/comparador/comparador.css`: estilos del botón, la barra y el panel (con desplazamiento horizontal en móvil).

## Productos de prueba recomendados (DummyJSON)

| Producto | ID | Categoría | Precio (USD) | Calificación | Stock | Uso en pruebas |
| --- | --- | --- | --- | --- | --- | --- |
| Amazon Echo Plus | 99 | `mobile-accessories` (pág. 1) | `$99.99` | `4.99 / 5` | 61 | Selección base y empate en precio |
| Apple Airpods | 100 | `mobile-accessories` (pág. 1) | `$129.99` | `4.15 / 5` | 67 | Selección base y empate en calificación |
| Apple AirPods Max Silver | 101 | `mobile-accessories` (pág. 1) | `$549.99` | `3.47 / 5` | 59 | Tercer producto |
| Apple Airpower Wireless Charger | 102 | `mobile-accessories` (pág. 1) | `$79.99` | `3.68 / 5` | 1 | Cuarto producto (prueba de límite) |
| Apple HomePod Mini Cosmic Grey | 103 | `mobile-accessories` (pág. 1) | `$99.99` | `4.62 / 5` | 27 | Empate en menor precio (`$99.99`) con Amazon Echo Plus |
| Apple iPhone Charger | 104 | `mobile-accessories` (pág. 1) | `$19.99` | `4.15 / 5` | 31 | Empate en calificación (`4.15`) con Apple Airpods |
| Samsung Galaxy S8 | 132 | `smartphones` | `$499.99` | `4.4 / 5` | 0 | Producto sin disponibilidad (`stock = 0`) |

## Registro de los 8 casos manuales

| # | Caso de prueba | Datos utilizados | Resultado esperado / verificado |
| --- | --- | --- | --- |
| 1 | Seleccionar 2 y luego 3 productos y comprobar datos | `Amazon Echo Plus` (99), `Apple Airpods` (100), luego `Apple AirPods Max Silver` (101) | El contador pasa a `2/3` y luego `3/3`. El panel muestra imagen, nombre, precio, calificación, categoría y disponibilidad correctos. Destaca `$99.99` (`Menor precio`) y `4.99 / 5` (`Mayor calificación`). |
| 2 | Intentar añadir el mismo ID otra vez sin duplicar | Volver a interactuar con `Amazon Echo Plus` (ID 99) ya seleccionado | Nunca aparece duplicado en la barra ni en la tabla; el control alterna el estado y `agregar()` ignora IDs repetidos. |
| 3 | Intentar añadir un cuarto producto (límite) | Con IDs 99, 100 y 101 seleccionados, pulsar `Comparar` en `Apple Airpower Wireless Charger` (102) | Se mantienen los 3 productos previos, el contador sigue en `3/3` y aparece el aviso de límite en la barra. |
| 4 | Retirar el producto de menor precio y recalcular | Desde el panel con IDs 99, 100 y 101, pulsar `Retirar` en `Amazon Echo Plus` (`$99.99`) | Quedan 2 productos; el contador baja a `2/3` y `Menor precio` pasa automáticamente a `Apple Airpods` (`$129.99`) junto con `Mayor calificación` (`4.15 / 5`). |
| 5 | Empate en precio o calificación | Precio: `Amazon Echo Plus` (`$99.99`), `Apple HomePod Mini Cosmic Grey` (`$99.99`) y `Apple Airpods` (`$129.99`). Calificación: `Apple Airpods` (`4.15`), `Apple iPhone Charger` (`4.15`) y `Apple AirPods Max Silver` (`3.47`). | Todos los productos empatados reciben el distintivo correspondiente (`Menor precio` en ambos de `$99.99`; `Mayor calificación` en ambos de `4.15 / 5`). |
| 6 | Cambiar búsqueda, categoría o página del catálogo | Seleccionar 2 productos en `Accesorios` pág. 1, pasar a pág. 2, buscar `"Apple"` y cambiar a `Smartphones` | La barra conserva los productos seleccionados y sus datos intactos en memoria. |
| 7 | Limpiar selección y dejar un solo producto | Pulsar `Limpiar selección`; luego seleccionar 2 productos y retirar 1 en el panel | Con 0 productos muestra la cabecera vacía con el botón `Limpiar selección` deshabilitado; con 1 producto muestra ese producto en la tabla sin destacados e invita a seleccionar al menos dos productos. |
| 8 | Disponibilidad por stock e independencia del carrito | Comparar `Samsung Galaxy S8` (ID 132, `stock: 0`) junto con `Amazon Echo Plus` (ID 99, `stock: 61`) | `Samsung Galaxy S8` muestra `Sin disponibilidad` y `Amazon Echo Plus` muestra `Disponible`. El contador del carrito permanece sin cambios al seleccionar, retirar o limpiar en el comparador. |

## Capturas para adjuntar en el Pull Request

Adjunta estas 3 capturas al abrir el PR (o guárdalas en `docs/capturas/`):

1. **Panel con 3 productos:** `Amazon Echo Plus`, `Apple Airpods` y `Apple AirPods Max Silver` en `/comparador`.
2. **Estado de límite alcanzado:** `Comparador (3/3)` con el texto `"Puedes comparar hasta tres productos. Retira uno para añadir otro."` tras pulsar `Comparar` en un 4.º producto.
3. **Caso de empate:** `Amazon Echo Plus` (`$99.99`) y `Apple HomePod Mini Cosmic Grey` (`$99.99`) con la etiqueta `Menor precio` en ambos.
