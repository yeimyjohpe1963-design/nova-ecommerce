import { test, expect } from '@playwright/test';
import { responderCatalogo, PRODUCTO_A } from './ayudas';

const RUTA_CATALOGO = '**/products/category/mobile-accessories**';

test.describe('Catálogo', () => {
  test('1. muestra estado vacío y recupera el catálogo al limpiar la búsqueda', async ({ page }) => {
    await page.route('**/products/**', async route => {
      const url = new URL(route.request().url());

      if (url.pathname.endsWith('/products/search')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            products: [],
            total: 0,
            skip: 0,
            limit: 6,
          }),
        });
        return;
      }

      if (url.pathname.includes('/products/category/')) {
        await responderCatalogo(route);
        return;
      }

      await route.continue();
    });

    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: PRODUCTO_A })
    ).toBeVisible();

    const buscador = page.getByLabel('Buscar productos');
    await buscador.fill('producto-que-no-existe');
    await buscador.press('Enter');

    const estadoVacio = page.locator('.catalogo-estado--vacio');

    await expect(estadoVacio).toBeVisible();
    await expect(estadoVacio).toContainText('Sin resultados para');

    await estadoVacio
      .getByRole('button', { name: 'Limpiar búsqueda' })
      .click();

    await expect(
      page.getByRole('heading', { name: PRODUCTO_A })
    ).toBeVisible();

    await expect(
      page.getByRole('heading', { name: 'Teclado NOVA' })
    ).toBeVisible();
  });

  test('2. informa HTTP 500 y recupera el catálogo al reintentar', async ({ page }) => {
    let solicitudesFallidas = 0;

    await page.route(RUTA_CATALOGO, async route => {
      solicitudesFallidas++;

      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Error controlado de catálogo',
        }),
      });
    });

    await page.goto('/');

    const estadoError = page.locator('.catalogo-estado--error');

    await expect(estadoError).toBeVisible();
    await expect(estadoError).toContainText('No pudimos cargar los productos');
    await expect(estadoError).toContainText('500');

    // A partir de aquí, las nuevas peticiones responden correctamente.
    await page.unroute(RUTA_CATALOGO);

    await page.route(RUTA_CATALOGO, async route => {
      await responderCatalogo(route);
    });

    await estadoError
      .getByRole('button', { name: 'Reintentar' })
      .click();

    await expect(
      page.getByRole('heading', { name: PRODUCTO_A })
    ).toBeVisible();

    await expect(
      page.getByRole('heading', { name: 'Teclado NOVA' })
    ).toBeVisible();

    expect(solicitudesFallidas).toBeGreaterThanOrEqual(1);
  });
});
