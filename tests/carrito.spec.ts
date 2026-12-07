import { test, expect } from '@playwright/test';
import { prepararCatalogo, agregarProducto, PRODUCTO_A, PRODUCTO_B } from './ayudas';

test('3. calcula unidades y total al repetir, cambiar y retirar productos', async ({ page }) => {
  await prepararCatalogo(page);
  await page.goto('/');

  // Dos unidades de A y una de B: 2 × 10.50 + 1 × 20.25 = 41.25.
  await agregarProducto(page, PRODUCTO_A);
  await agregarProducto(page, PRODUCTO_A);
  await agregarProducto(page, PRODUCTO_B);

  await page.getByRole('button', { name: /Abrir carrito, 3 unidades/ }).click();
  const dialogo = page.getByRole('dialog', { name: 'Carrito de compras' });

  await expect(dialogo.locator('.bolsa-lineas > li')).toHaveCount(2);
  await expect(dialogo.getByRole('heading', { name: 'LA BOLSA (3)' })).toBeVisible();
  await expect(dialogo.locator('.bolsa-pie .checkout-total strong')).toHaveText('$41.25 USD');

  const lineaA = dialogo.locator('.bolsa-lineas > li').filter({ hasText: PRODUCTO_A });
  await lineaA.getByRole('button', { name: `Añadir ${PRODUCTO_A}` }).click();

  // Ahora A tiene 3 unidades. Retirar B deja 3 × 10.50 = 31.50.
  const lineaB = dialogo.locator('.bolsa-lineas > li').filter({ hasText: PRODUCTO_B });
  await lineaB.getByRole('button', { name: 'Retirar' }).click();

  await expect(dialogo.locator('.bolsa-lineas > li')).toHaveCount(1);
  await expect(dialogo.getByRole('heading', { name: 'LA BOLSA (3)' })).toBeVisible();
  await expect(dialogo.getByText(PRODUCTO_A)).toBeVisible();
  await expect(dialogo.getByText(PRODUCTO_B)).toHaveCount(0);
  await expect(dialogo.locator('.bolsa-pie .checkout-total strong')).toHaveText('$31.50 USD');
});
