import { expect, type Page, type Route } from '@playwright/test';
import productos from './fixtures/productos.json' with { type: 'json' };
import compra from './fixtures/compra.json' with { type: 'json' };

export const PRODUCTO_A = 'Auriculares NOVA';
export const PRODUCTO_B = 'Teclado NOVA';

// Respuesta ficticia del catálogo.
export async function responderCatalogo(route: Route) {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(productos),
  });
}

// Intercepta la ruta REAL utilizada por AppCompra.
export async function prepararCatalogo(page: Page) {
  await page.route(
    '**/products/category/mobile-accessories**',
    responderCatalogo
  );
}

// Simula una sesión de prueba.
export async function prepararAutenticacion(page: Page) {
  await page.route('**/auth/login', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        accessToken: 'token-ficticio-playwright',
      }),
    });
  });

  await page.route('**/auth/me', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 1,
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily.johnson@example.com',
      }),
    });
  });
}

// Simula una compra exitosa.
export async function prepararRespuestaCompra(page: Page) {
  await page.route('**/carts/add', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(compra),
    });
  });
}

// Agrega un producto y cierra la bolsa.
export async function agregarProducto(page: Page, nombre: string) {
  await page.getByRole('button', {
    name: `Añadir ${nombre} al carrito`,
    exact: true,
  }).click();

  const dialogo = page.getByRole('dialog', {
    name: 'Carrito de compras',
  });

  await expect(dialogo).toBeVisible();

  await dialogo.getByRole('button', {
    name: 'Cerrar bolsa',
  }).click();
  await expect(dialogo).toBeHidden();
}


// Prepara un carrito y llega al formulario de checkout.
export async function abrirCheckoutConProducto(page: Page) {
  await page.goto('/');

  await agregarProducto(page, PRODUCTO_A);

  await page
    .getByRole('button', { name: /Abrir carrito/ })
    .click();

  const dialogo = page.getByRole('dialog', {
    name: 'Carrito de compras',
  });

  await dialogo
    .getByRole('button', { name: 'Continuar con mi compra' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'CUENTA DE PRUEBA' })
  ).toBeVisible();

  await page
    .getByLabel('Usuario de prueba')
    .fill('usuario-ficticio');

  await page
    .getByLabel('Contraseña de prueba')
    .fill('clave-ficticia');

  await page
    .getByRole('button', { name: 'Entrar' })
    .click();

  const continuar = page.getByRole('button', {
    name: 'Continuar con la compra',
  });

  await expect(continuar).toBeVisible();
  await continuar.click();

  await expect(
    page.getByRole('heading', { name: 'COMPLETA TU PEDIDO' })
  ).toBeVisible();
}

// Completa los datos ficticios del formulario.
export async function completarFormulario(
  page: Page,
  entrega: 'domicilio' | 'recogida' = 'domicilio'
) {
  await page.getByLabel('Nombre de prueba').fill('Ana Prueba');

  await page
    .getByLabel('Correo de prueba')
    .fill('ana@example.test');

  await page.getByLabel('Ciudad').fill('Manizales');

  if (entrega === 'recogida') {
    await page.getByLabel('Recogida de práctica').check();
  } else {
    await page
      .getByLabel('Dirección ficticia')
      .fill('Calle ficticia 123');
  }

  await page
    .getByLabel(/Entiendo que es una compra de práctica/)
    .check();
}
