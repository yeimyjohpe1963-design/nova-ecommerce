# NOVA - Suite de pruebas E2E con Playwright

## Instalación

Desde la raíz del proyecto:

```bash
npm install -D @playwright/test @types/node
npx playwright install chromium
```

## Ejecución

```bash
npx playwright test
npx playwright test tests/catalogo.spec.ts
npx playwright test tests/carrito.spec.ts
npx playwright test tests/checkout.spec.ts
npx playwright show-report
```

La configuración inicia Vite en `http://127.0.0.1:5174`. Si el servidor ya está activo, Playwright lo reutiliza.

## Escenarios

1. Catálogo vacío y recuperación al limpiar búsqueda.
2. Error HTTP 500 del catálogo y reintento.
3. Dos productos, tres unidades, cambio de cantidad, retiro y total independiente.
4. Validación del formulario vacío y dirección opcional en recogida.
5. Compra simulada exitosa y verificación del cuerpo POST.
6. Compra HTTP 500, conservación del carrito/campos y reintento exitoso.

## Datos simulados

- `tests/fixtures/productos.json`: dos productos ficticios con precios conocidos.
- `tests/fixtures/compra.json`: respuesta ficticia válida para `/carts/add`.
- `/auth/login` y `/auth/me`: respuestas simuladas para habilitar el checkout sin depender de una cuenta real.
- `GET /products/category/mobile-accessories`: catálogo interceptado.
- `POST /carts/add`: compra interceptada; no se realiza ningún cobro.

## Nota

Las pruebas están escritas contra los nombres accesibles y estructura del NOVA incluido en el ZIP revisado. Si tu rama local tiene cambios distintos, puede ser necesario ajustar localizadores o la ruta del catálogo.
