import { test, expect } from '@playwright/test';
import compra from './fixtures/compra.json' with { type: 'json' };
import {
  prepararCatalogo,
  prepararAutenticacion,
  prepararRespuestaCompra,
  abrirCheckoutConProducto,
  completarFormulario,
} from './ayudas';

test.describe('Checkout', () => {
  test('4. valida formulario vacío y permite recogida sin dirección', async ({ page }) => {
    await prepararCatalogo(page);
    await prepararAutenticacion(page);
    await prepararRespuestaCompra(page);

    let envios = 0;
    page.on('request', request => {
      if (request.url().endsWith('/carts/add') && request.method() === 'POST') envios += 1;
    });

    await abrirCheckoutConProducto(page);

    await page.getByRole('button', { name: /Confirmar pedido de práctica/ }).click();

    await expect(page.getByText('Escribe un nombre válido.')).toBeVisible();
    await expect(page.getByText('Escribe un correo válido.')).toBeVisible();
    await expect(page.getByText('Escribe la ciudad.')).toBeVisible();
    await expect(page.getByText('Escribe una dirección ficticia válida.')).toBeVisible();
    await expect(page.getByText('Confirma que utilizarás datos ficticios.')).toBeVisible();
    expect(envios).toBe(0);

    await completarFormulario(page, 'recogida');
    await expect(page.getByLabel('Dirección ficticia')).toHaveCount(0);

    await page.getByRole('button', { name: /Confirmar pedido de práctica/ }).click();
    await expect(page.getByRole('heading', { name: 'TU SELECCIÓN ESTÁ LISTA.' })).toBeVisible();
    expect(envios).toBe(1);
  });

  test('5. envía IDs y cantidades y confirma una compra simulada', async ({ page }) => {
    await prepararCatalogo(page);
    await prepararAutenticacion(page);

    let cuerpoEnviado: unknown;
    await page.route('**/carts/add', async route => {
      cuerpoEnviado = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(compra),
      });
    });

    await abrirCheckoutConProducto(page);
    await completarFormulario(page, 'domicilio');
    await page.getByRole('button', { name: /Confirmar pedido de práctica/ }).click();

    await expect(page.getByRole('heading', { name: 'TU SELECCIÓN ESTÁ LISTA.' })).toBeVisible();
    expect(cuerpoEnviado).toEqual({
      userId: 1,
      products: [{ id: 101, quantity: 1 }],
    });

    await page.getByRole('button', { name: /Seguir explorando/ }).click();
    await page.getByRole('button', { name: /Abrir carrito, 0 unidades/ }).click();
    await expect(page.getByRole('dialog', { name: 'Carrito de compras' }).getByRole('status')).toContainText('Aquí empieza tu selección.');
  });

  test('6. conserva carrito y campos tras HTTP 500 y permite reintentar', async ({ page }) => {
    await prepararCatalogo(page);
    await prepararAutenticacion(page);

    let intentos = 0;
    await page.route('**/carts/add', async route => {
      intentos += 1;
      if (intentos === 1) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Fallo controlado de compra' }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(compra),
      });
    });

    await abrirCheckoutConProducto(page);
    await completarFormulario(page, 'domicilio');

    const nombre = page.getByLabel('Nombre de prueba');
    await page.getByRole('button', { name: /Confirmar pedido de práctica/ }).click();

    await expect(page.getByRole('alert')).toContainText('HTTP 500');
    await expect(page.getByRole('heading', { name: 'COMPLETA TU PEDIDO' })).toBeVisible();
    await expect(nombre).toHaveValue('Ana Prueba');
    await expect(page.getByLabel('Correo de prueba')).toHaveValue('ana@example.test');
    await expect(page.getByLabel(/Entiendo que es una compra de práctica/)).toBeChecked();
    await expect(page.getByText('Auriculares NOVA')).toBeVisible();
    await expect(page.getByText('1 × $10.50 USD')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'TU SELECCIÓN ESTÁ LISTA.' })).toHaveCount(0);

    await page.getByRole('button', { name: /Confirmar pedido de práctica/ }).click();
    await expect(page.getByRole('heading', { name: 'TU SELECCIÓN ESTÁ LISTA.' })).toBeVisible();
    expect(intentos).toBe(2);

    await page.getByRole('button', { name: /Seguir explorando/ }).click();
    await page.getByRole('button', { name: /Abrir carrito, 0 unidades/ }).click();
    await expect(page.getByRole('dialog', { name: 'Carrito de compras' }).getByRole('status')).toContainText('Aquí empieza tu selección.');
  });
});
