import { expect, test } from '@playwright/test';
import { createRoster } from './utils';

test('applies theme tokens and restores the preference on reload', async ({ page }) => {
  await page.goto('/settings');
  const html = page.locator('html');
  const meta = page.locator('meta[name="theme-color"]');
  await page.getByTestId('theme-dark').click();
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 16, 23)');
  await expect(meta).toHaveAttribute('content', '#0B1017');
  expect(
    await html.evaluate((el) =>
      ['--fg', '--fg-accent'].map((name) =>
        getComputedStyle(el).getPropertyValue(name).trim().toLowerCase()
      )
    )
  ).toEqual(['#eef4f7', '#62e1dd']);
  await page.getByTestId('theme-light').click();
  await expect(html).not.toHaveClass(/dark/);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 248, 250)');
  await expect(meta).toHaveAttribute('content', '#F6F8FA');
  await page.getByTestId('theme-system').click();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).not.toHaveClass(/dark/);
});

test('loads the three local font families and the supplied logo', async ({ page }) => {
  const fontUrls: string[] = [];
  page.on('response', (response) => {
    if (response.url().includes('.woff2')) fontUrls.push(response.url());
  });
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    const families = ['Space Grotesk', 'Inter', 'JetBrains Mono'];
    return Promise.all(
      families.map(async (family) => {
        await document.fonts.load(`400 16px "${family}"`, 'Éléments d’armée');
        return [...document.fonts].some(
          (font) => font.family.replace(/['"]/g, '') === family && font.status === 'loaded'
        );
      })
    );
  });
  expect(loaded).toEqual([true, true, true]);
  expect(fontUrls.length).toBeGreaterThanOrEqual(3);
  expect(fontUrls.every((url) => new URL(url).origin === new URL(page.url()).origin)).toBe(true);
  await expect(page.locator('img[src$="muster-icon.svg"]').first()).toHaveJSProperty(
    'complete',
    true
  );
});

test('dialog remains usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/collections');
  const trigger = page.getByTestId('create-collection-button');
  await trigger.click();
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  const duration = await dialog.evaluate((el) =>
    parseFloat(getComputedStyle(el).transitionDuration)
  );
  expect(duration).toBeLessThanOrEqual(0.001);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

for (const width of [390, 768, 1024, 1440]) {
  test(`navigation and layout at ${width}px in French`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/settings');
    await page.getByLabel('Interface language').selectOption('fr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    const primary = page
      .getByRole('navigation', { name: 'Navigation principale' })
      .filter({ visible: true });
    for (const [label, path] of [
      ['Accueil', '/'],
      ['Règles', '/factions'],
      ['Armées', '/armies'],
      ['Paramètres', '/settings']
    ]) {
      const link = primary.getByRole('link', { name: label, exact: true });
      await link.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(link).toHaveAttribute('aria-current', 'page');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
      );
      expect(
        await page.locator('#app-content').evaluate((el) => el.scrollWidth <= el.clientWidth)
      ).toBe(true);
    }
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await primary.getByRole('link', { name: 'Accueil' }).click();
      await expect(page.getByTestId('data-version').filter({ visible: true })).toHaveCount(1);
      await page.screenshot({ path: testInfo.outputPath(`dashboard-${width}-${scheme}.png`) });
    }
  });
}

test('keeps brand, theme, local fonts and a saved roster available offline in the production PWA', async ({
  page,
  context
}) => {
  test.skip(!process.env.WEB_BASE_URL, 'Requires the production service worker.');
  await page.goto('/settings');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true);
  await page.getByTestId('theme-dark').click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  const { rosterName } = await createRoster(page);
  await page.goto('/factions');
  await expect(page.getByTestId('faction-search')).toBeVisible();
  await page.goto('/');
  await expect(page.getByTestId('roster-preview-card')).toContainText(rosterName);
  await context.setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  await expect(page.getByTestId('offline-banner')).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  // Chromium can report navigator.onLine=true after a service-worker navigation.
  // Prove the network is unavailable using a request outside the precache.
  expect(
    await page.evaluate(async () => {
      try {
        await fetch(`/data/offline-probe-${Date.now()}.json`, { cache: 'no-store' });
        return false;
      } catch {
        return true;
      }
    })
  ).toBe(true);
  await expect(page.getByTestId('roster-preview-card')).toContainText(rosterName);
  await expect
    .poll(() =>
      page
        .locator('img[src$="muster-icon.svg"]')
        .filter({ visible: true })
        .evaluate((img: HTMLImageElement) => img.naturalWidth)
    )
    .toBeGreaterThan(0);
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Promise.all(
      ['Space Grotesk', 'Inter', 'JetBrains Mono'].map(async (family) => {
        const faces = await document.fonts.load(`400 16px "${family}"`);
        return faces.some((face) => face.status === 'loaded');
      })
    );
  });
  expect(fonts).toEqual([true, true, true]);
  await page.goto('/factions');
  await expect(page.getByTestId('faction-search')).toBeVisible();
});

test('shows one or several collections and recent rosters without overflowing', async ({
  page
}, testInfo) => {
  const names = ['Tyranids collection', 'Collection-au-nom-très-long-sans-espaces-pour-le-jeu'];
  for (const [index, name] of names.entries()) {
    await page.goto('/collections');
    await page.getByTestId('create-collection-button').click();
    await page.getByTestId('collection-name-input').fill(name);
    await page
      .getByTestId('collection-faction-field-select')
      .selectOption(index === 0 ? 'tyranids' : 'astra-militarum');
    await page.getByTestId('create-collection-submit').click();
    await expect(page).toHaveURL(/\/collections\/[0-9a-f-]{36}$/i);
    await page.goto('/');
    await expect(page.getByTestId('collection-preview-card')).toHaveCount(index + 1);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.screenshot({ path: testInfo.outputPath(`dashboard-${index + 1}-collections.png`) });
  }
  const { rosterName } = await createRoster(page);
  await page.goto('/');
  await expect(page.getByTestId('roster-preview-card')).toContainText(rosterName);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(
      page.getByTestId('collection-preview-card').filter({ hasText: names[1] })
    ).toBeVisible();
    expect(
      await page.locator('#app-content').evaluate((el) => el.scrollWidth <= el.clientWidth)
    ).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`dashboard-filled-${width}.png`) });
  }
});
