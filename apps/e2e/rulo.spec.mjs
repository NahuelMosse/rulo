import { test, expect } from '@playwright/test';

const PHONE = { width: 390, height: 844 };
const SCREENS = [[360, 740], [390, 844], [768, 1024], [1024, 768], [1366, 650], [1440, 900], [1536, 730], [1920, 950], [2560, 1300], [3440, 1300]];
const THURSDAY_MORNING = new Date('2026-12-17T10:00:00-03:00');
const THURSDAY_AFTERNOON = new Date('2026-12-17T15:00:00-03:00');
const SUNDAY = new Date('2026-12-20T11:00:00-03:00');

const messageOf = async (link) => new URL(await link.getAttribute('href')).searchParams.get('text');
const sendLink = (page) => page.getByRole('link', { name: 'Mandar por WhatsApp' });

async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('la portada dice qué hace Rulo, dónde y cómo reservar', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Rulo, taller de bicicletas en Chacarita');
  await expect(page.getByRole('heading', { level: 1, name: '¡Buscala, Rulo!' })).toBeVisible();
  const hero = page.locator('#inicio');
  await expect(hero).toContainText('Puesta a punto para tu bici en Chacarita.');
  await expect(hero.getByRole('link', { name: 'Reservar por WhatsApp' })).toHaveAttribute('href', '#reservar');
});

test('el día, el momento y el barrio elegidos van en el mensaje', async ({ page }) => {
  await page.clock.setFixedTime(THURSDAY_MORNING);
  await page.goto('/');
  await page.getByRole('radio', { name: 'lunes 21' }).check({ force: true });
  await page.locator('label', { hasText: 'Tarde' }).click();
  await page.getByLabel('Tu barrio').fill('Colegiales');
  const text = 'Hola Rulo, quiero reservar la puesta a punto de mi bici para el lunes 21 a la tarde. ¿Pueden pasar a buscarla por casa? Estoy en Colegiales.';
  await expect(page.locator('[data-note]')).toHaveText(text);
  expect(await messageOf(sendLink(page))).toBe(text);
});

test('si la lleva la persona, no se pide el barrio', async ({ page }) => {
  await page.goto('/');
  await page.locator('label', { hasText: 'La llevo yo' }).click();
  await expect(page.getByLabel('Tu barrio')).toBeHidden();
  expect(await messageOf(sendLink(page))).toContain('La llevo yo al taller.');
});

test('a la tarde, hoy ya no ofrece la mañana', async ({ page }) => {
  await page.clock.setFixedTime(THURSDAY_AFTERNOON);
  await page.goto('/');
  await expect(page.getByRole('radio', { name: 'Mañana', exact: true })).toBeDisabled();
  expect(await messageOf(sendLink(page))).toContain('a la tarde');
});

test('el domingo figura cerrado y no se puede reservar para ese día', async ({ page }) => {
  await page.clock.setFixedTime(SUNDAY);
  await page.goto('/');
  await expect(page.locator('[data-status]')).toHaveText('Abre mañana a las 9');
  await expect(page.locator('.day')).toHaveCount(6);
  await expect(page.getByRole('radio', { name: /^domingo/ })).toHaveCount(0);
});

test('bajo /rulo/ carga entera, sin errores ni imágenes rotas', async ({ page }) => {
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await page.goto('/rulo/');
  await scrollThrough(page);
  await page.waitForLoadState('networkidle');
  const broken = await page.locator('img').evaluateAll((all) => all.filter((i) => i.checkVisibility() && !i.naturalWidth).map((i) => i.currentSrc || i.src));
  expect(broken).toEqual([]);
  expect(problems).toEqual([]);
});

for (const [width, height] of SCREENS) {
  test(`a ${width}x${height} no desborda${width >= 1024 ? ' y cada sección entra en la pantalla' : ''}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/rulo/');
    await scrollThrough(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    if (width < 1024) return;
    const tall = await page.locator('main > section:not(#retiro), footer').evaluateAll((all) => all
      .map((e) => [e.id || e.className, e.offsetHeight / innerHeight])
      .filter(([, screens]) => screens > 1.15)
      .map(([name, screens]) => `${name} ${screens.toFixed(2)}`));
    expect(tall).toEqual([]);
  });
}

test('en el celular, lo que se toca mide 44 px o más', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const small = await page.locator('main a, main .seg label, main .day, main input[type="text"], header a, footer a').evaluateAll((all) => all
    .filter((e) => e.checkVisibility())
    .map((e) => ({ name: e.textContent.trim(), box: e.getBoundingClientRect() }))
    .filter(({ box }) => box.width && (box.height < 43.5 || box.width < 43.5))
    .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`));
  expect(small).toEqual([]);
});

test('la imagen para compartir es una dirección absoluta', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://nahuelmosse.github.io/rulo/assets/img/og.jpg');
});
