import { test, expect, Page } from '@playwright/test';
const input = (page: Page, name: string) => page.locator(`ion-input[name="${name}"] input`);
async function register(page: Page, user: string): Promise<void> {
  await page.goto('/register');
  await input(page, 'user').fill(user);
  await input(page, 'pin').fill('0123');
  await input(page, 'confirm').fill('0123');
  await page.getByRole('button', { name: 'Crear cuenta y entrar' }).click();
  await expect(page).toHaveURL(/home\/mis-datos/);
}
test('recorrido integrado: validaciones, SQLite, segmentos, CRUD HTTP, 404, sesión y offline tras reiniciar', async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/opportunities');
  await expect(page).toHaveURL(/login/);
  await input(page, 'user').fill('ab');
  await input(page, 'pin').fill('1234');
  await expect(page.getByRole('button', { name: 'Ingresar' })).toBeDisabled();
  await input(page, 'user').fill('abc');
  await input(page, 'pin').fill('12a4');
  await expect(page.getByRole('button', { name: 'Ingresar' })).toBeDisabled();
  const user = 't' + Date.now().toString().slice(-6);
  await register(page, user);
  await expect(page.getByRole('heading', { name: new RegExp('Hola, ' + user) })).toBeVisible();
  await input(page, 'firstName').fill('Vicente');
  await input(page, 'lastName').fill('Prueba');
  await page.locator('ion-select[name="education"]').click();
  await page.getByRole('radio', { name: 'Profesional', exact: true }).click();
  await page.locator('mat-datepicker-toggle button').click();
  await page
    .locator('mat-month-view button.mat-calendar-body-cell:not(.mat-calendar-body-disabled)')
    .last()
    .click();
  await page.getByRole('button', { name: 'Mostrar', exact: true }).click();
  await expect(page.locator('ion-alert')).toContainText('Vicente');
  await page.getByRole('button', { name: 'Aceptar', exact: true }).click();
  await page.getByRole('button', { name: 'Guardar perfil' }).click();
  await expect(page.locator('ion-toast')).toContainText('Perfil guardado');
  await page.reload();
  await expect(input(page, 'firstName')).toHaveValue('Vicente');
  await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
  await expect(input(page, 'firstName')).toHaveValue('');
  await page.reload();
  await expect(input(page, 'firstName')).toHaveValue('Vicente');
  await page.locator('ion-segment-button[value="experiencia"]').click();
  await input(page, 'company').fill('Empresa de prueba');
  await input(page, 'role').fill('Desarrollador');
  await page.getByRole('button', { name: 'Agregar experiencia', exact: true }).click();
  await expect(page.locator('.record-card')).toContainText('Empresa de prueba');
  await page.getByRole('button', { name: 'Editar', exact: true }).click();
  await input(page, 'role').fill('Analista');
  await page.getByRole('button', { name: 'Guardar cambios', exact: true }).click();
  await expect(page.locator('.record-card')).toContainText('Analista');
  await page.reload();
  await expect(page.locator('.record-card')).toContainText('Empresa de prueba');
  await page.locator('ion-segment-button[value="certificaciones"]').click();
  await input(page, 'name').fill('Ionic inicial');
  await page.locator('input[name="obtained"]').fill('2026-01-01');
  await page.locator('ion-checkbox').click();
  await page.locator('input[name="expiry"]').fill('2027-01-01');
  await page.getByRole('button', { name: 'Agregar certificación', exact: true }).click();
  await expect(page.locator('.record-card')).toContainText('Ionic inicial');
  await page.reload();
  await expect(page.locator('.record-card')).toContainText('Ionic inicial');
  await page.getByRole('link', { name: 'Oportunidades', exact: true }).click();
  await expect(page.locator('.opportunity-card')).toHaveCount(6);
  await page.getByRole('link', { name: 'Nueva oportunidad' }).click();
  await input(page, 'title').fill('Vacante de prueba');
  await input(page, 'company').fill('Prueba automatizada');
  await input(page, 'location').fill('Santiago');
  await page.locator('ion-textarea textarea').fill('Creación y edición verificadas por HTTP real.');
  await page.getByRole('button', { name: 'Guardar oportunidad' }).click();
  await expect(page.locator('.opportunity-card')).toHaveCount(7);
  await page
    .locator('.opportunity-card')
    .filter({ hasText: 'Vacante de prueba' })
    .getByRole('link')
    .click();
  await expect(page.locator('.details')).toContainText('Prueba automatizada');
  await page.getByRole('link', { name: 'Editar oportunidad' }).click();
  await input(page, 'title').fill('Vacante editada');
  await page.getByRole('button', { name: 'Guardar oportunidad' }).click();
  await page
    .locator('.opportunity-card')
    .filter({ hasText: 'Vacante editada' })
    .getByRole('link')
    .click();
  await page.getByRole('button', { name: 'Eliminar', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Eliminar', exact: true }).click();
  await expect(page.locator('.opportunity-card')).toHaveCount(6);
  await page.goto('/opportunities/no-existe');
  await expect(page.getByRole('alert')).toContainText('HTTP 404');
  await page.goto('/ruta-inexistente');
  await expect(page.getByRole('heading', { name: 'Este camino no existe.' })).toBeVisible();
  await page.getByRole('link', { name: 'Ir a mi perfil' }).click();
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/login/);
  await page.goto('/home/experiencia');
  await expect(page).toHaveURL(/login/);
  await input(page, 'user').fill(user);
  await input(page, 'pin').fill('9999');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('alert')).toContainText('incorrectos');
  await input(page, 'pin').fill('0123');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page).toHaveURL(/home/);
  await page.getByRole('link', { name: 'Oportunidades', exact: true }).click();
  await expect(page.locator('.opportunity-card')).toHaveCount(6);
  // Esperar al SW y a la precarga de chunks antes de desconectar y reiniciar.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), {
          once: true,
        }),
      );
  });
  await page.screenshot({
    path: 'evidence/oportunidades-desktop.png',
    fullPage: true,
    animations: 'disabled',
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.opportunity-card')).toHaveCount(6, { timeout: 35000 });
  await expect(page.getByRole('status')).toContainText('Sin conexión');
  await page.locator('.opportunity-card').first().getByRole('link').click();
  await expect(page.locator('.details')).toContainText('Copia local');
  await page.getByRole('link', { name: 'Mi perfil', exact: true }).click();
  await expect(input(page, 'firstName')).toHaveValue('Vicente');
  await expect(page.locator('app-opportunity-detail')).toBeHidden();
  await page.screenshot({
    path: 'evidence/perfil-offline-desktop.png',
    fullPage: true,
    animations: 'disabled',
  });
  await context.setOffline(false);
  await page.getByRole('link', { name: 'Oportunidades', exact: true }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.locator('.opportunity-card')).toHaveCount(6);
  expect(errors).toEqual([]);
});
test('pantalla móvil, cámara por selección y ubicación liberada al salir', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -33.4489, longitude: -70.6693, accuracy: 10 });
  await register(page, 'm' + Date.now().toString().slice(-6));
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);
  const fileChooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Tomar o elegir foto' }).click();
  await (await fileChooser).setFiles('src/assets/icon/favicon.png');
  await expect(page.locator('.avatar img')).toBeVisible();
  await page.screenshot({
    path: 'evidence/perfil-mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('link', { name: 'Mi ubicación', exact: true }).click();
  await page.getByRole('button', { name: 'Obtener ubicación' }).click();
  await expect(page.locator('.coordinates')).toContainText('-33,4489');
  await expect(page.locator('.notice').last()).toContainText('Activo');
  await expect(page.getByRole('link', { name: 'Abrir mapa en OpenStreetMap' })).toHaveAttribute(
    'href',
    /openstreetmap\.org.*mlat=-33\.4489/,
  );
  await page.screenshot({
    path: 'evidence/examen-final/mapa-mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await expect(page.locator('ion-list')).toContainText('Sin seguimiento');
  await expect(page.locator('ion-list')).toContainText('2.1.0');
  await page.screenshot({
    path: 'evidence/examen-final/ajustes-mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
});

test('API de usuarios y posts externos: consultar, crear, actualizar y eliminar', async ({
  page,
  context,
}) => {
  await register(page, 'a' + Date.now().toString().slice(-6));
  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await page.getByRole('button', { name: 'Cargar contactos', exact: true }).click();
  const contacts = page.locator('app-api-contacts');
  await expect(contacts.locator('.record-card')).toHaveCount(1);
  await input(page, 'contactName').fill('Contacto prueba');
  await input(page, 'contactEmail').fill('prueba@example.com');
  await page.getByRole('button', { name: 'Guardar contacto', exact: true }).click();
  const contact = contacts.locator('.record-card').filter({ hasText: 'prueba@example.com' });
  await expect(contact).toContainText('Contacto prueba');
  await contact.getByRole('button', { name: 'Consultar y editar contacto' }).click();
  await expect(input(page, 'contactName')).toHaveValue('Contacto prueba');
  await input(page, 'contactName').fill('Contacto actualizado');
  await page.getByRole('button', { name: 'Guardar contacto', exact: true }).click();
  await expect(contact).toContainText('Contacto actualizado');
  await contact.getByRole('button', { name: 'Eliminar contacto' }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Eliminar', exact: true }).click();
  await expect(contacts.locator('.record-card')).toHaveCount(1);
  await page.getByRole('link', { name: 'Comunidad', exact: true }).click();
  const posts = page.locator('app-posts');
  await expect(posts.locator('.record-card')).toHaveCount(8, { timeout: 30000 });
  await posts.locator('.record-card').first().getByRole('button', { name: 'Ver por ID' }).click();
  await expect(page.locator('.post-body')).toBeVisible();
  await input(page, 'title').fill('Publicación de prueba');
  await page.locator('ion-textarea textarea').fill('Contenido de ejemplo para verificar HTTP.');
  await page.getByRole('button', { name: 'Enviar POST' }).click();
  await expect(posts.getByRole('status')).toContainText('POST aceptado');
  await posts
    .locator('.record-card')
    .first()
    .getByRole('button', { name: 'Editar', exact: true })
    .click();
  await input(page, 'title').fill('Publicación editada');
  await page.getByRole('button', { name: 'Enviar PUT' }).click();
  await expect(posts.getByRole('status')).toContainText('PUT aceptado');
  await posts
    .locator('.record-card')
    .first()
    .getByRole('button', { name: 'Eliminar', exact: true })
    .click();
  await page.locator('ion-alert').getByRole('button', { name: 'Eliminar', exact: true }).click();
  await expect(posts.getByRole('status')).toContainText('DELETE');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Actualizar publicaciones' }).click();
  await expect(page.locator('.notice').filter({ hasText: 'Sin conexión' })).toBeVisible();
  await expect(posts.locator('.record-card')).toHaveCount(8);
  await context.setOffline(false);
});

test('CRUD local, campos condicionales, aislamiento entre cuentas y error sin caché', async ({
  page,
  context,
}) => {
  await register(page, 'r' + Date.now().toString().slice(-6));
  await page.locator('ion-segment-button[value="experiencia"]').click();
  await input(page, 'company').fill('Empresa privada de prueba');
  await input(page, 'role').fill('Analista');
  await page.locator('ion-checkbox').click();
  await expect(input(page, 'end')).toBeVisible();
  await input(page, 'start').fill('2020');
  await input(page, 'end').fill('2024');
  await page.getByRole('button', { name: 'Agregar experiencia', exact: true }).click();
  await expect(page.locator('.record-card')).toContainText('Empresa privada de prueba');
  await page.getByRole('button', { name: 'Eliminar', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Eliminar', exact: true }).click();
  await expect(page.locator('.record-card')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.empty-state')).toBeVisible();
  await page.locator('ion-segment-button[value="certificaciones"]').click();
  await input(page, 'name').fill('Certificado de prueba');
  await page.locator('input[name="obtained"]').fill('2026-01-01');
  await expect(page.locator('input[name="expiry"]')).toHaveCount(0);
  await page.locator('ion-checkbox').click();
  await page.locator('input[name="expiry"]').fill('2027-01-01');
  await page.getByRole('button', { name: 'Agregar certificación', exact: true }).click();
  await page.getByRole('button', { name: 'Editar', exact: true }).click();
  await input(page, 'name').fill('Certificado editado');
  await page.getByRole('button', { name: 'Guardar cambios', exact: true }).click();
  await expect(page.locator('.record-card')).toContainText('Certificado editado');
  await page.getByRole('button', { name: 'Eliminar', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Eliminar', exact: true }).click();
  await expect(page.locator('.record-card')).toHaveCount(0);
  await input(page, 'name').fill('Logro privado');
  await page.locator('input[name="obtained"]').fill('2026-01-01');
  await page.getByRole('button', { name: 'Agregar certificación', exact: true }).click();
  await expect(page.locator('.record-card')).toContainText('Logro privado');
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await register(page, 's' + Date.now().toString().slice(-6));
  await page.locator('ion-segment-button[value="certificaciones"]').click();
  await expect(page.locator('.record-card')).toHaveCount(0);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.getByRole('link', { name: 'Oportunidades', exact: true }).click();
  await expect(page.locator('app-opportunities').getByRole('alert')).toContainText(
    'ni datos guardados',
  );
  await expect(page.locator('.opportunity-card')).toHaveCount(0);
  await context.setOffline(false);
});
