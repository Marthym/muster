import { expect, test, type Locator, type Page } from '@playwright/test';
import { selectFactionAndDetachment } from './utils';

const factionUrl = '/faction/imperial-agents';
const indexUrl = '/data/index.json';

async function showPage(input?: HTMLElement | SVGElement) {
  let removed = false;
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.removedNodes.forEach((node) => {
        if (input && node.contains(input)) removed = true;
      });
    }
  });
  observer.observe(document, { childList: true, subtree: true });

  // The provider reads the offline counts after applying the index, including on fallback.
  const original = IDBObjectStore.prototype.getAllKeys;
  const refreshed = new Promise<void>((resolve) => {
    IDBObjectStore.prototype.getAllKeys = function (...args) {
      const request = original.apply(this, args);
      if (this.name === 'datasheets') {
        IDBObjectStore.prototype.getAllKeys = original;
        this.transaction.addEventListener('complete', () => resolve(), { once: true });
      }
      return request;
    };
  });
  try {
    for (const value of ['hidden', 'visible']) {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value });
      document.dispatchEvent(new Event('visibilitychange'));
    }
  } finally {
    Reflect.deleteProperty(document, 'visibilityState');
  }
  await refreshed;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  observer.disconnect();
  return input?.isConnected && !removed;
}

async function foreground(page: Page, field: Locator, offline = false) {
  const index = offline
    ? page.waitForEvent('requestfailed', (request) => request.url().endsWith(indexUrl))
    : page.waitForResponse((response) => response.url().endsWith(indexUrl) && response.ok());

  const [preserved] = await Promise.all([field.evaluate(showPage), index]);
  expect(preserved).toBe(true);
}

test('keeps the empty roster link mounted during foreground sync', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/');
  const link = page.getByRole('link', { name: 'Manage rosters' });
  await expect(link).toBeVisible();
  const sessionPath = '/src/data/personal-session.ts';
  await page.evaluate(async (path) => {
    const { notifySyncState } = await import(path);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') notifySyncState();
    });
  }, sessionPath);
  await foreground(page, link);
});

test('preserves faction search and filters on foreground', async ({ page }) => {
  await page.goto(factionUrl);
  await expect(page).toHaveURL(factionUrl);
  const search = page.getByTestId('datasheet-search');
  await search.fill('Assassin');
  await expect(page.locator('a[href*="/datasheet/"]')).toHaveCount(4);
  const role = page.getByTestId('datasheet-role-epic-hero');
  await role.click();
  await expect(role).toHaveAttribute('aria-selected', 'true');

  await foreground(page, search);
  await expect(search).toHaveValue('Assassin');
  await expect(role).toHaveAttribute('aria-selected', 'true');
});

test('preserves roster draft on foreground', async ({ page }) => {
  await page.goto('/rosters');
  await expect(page).toHaveURL('/rosters');
  await page.getByRole('button', { name: 'Create new roster' }).click();
  const name = page.getByTestId('roster-name-input');
  await name.fill('Copier-coller');
  await selectFactionAndDetachment(page);
  await expect(page.getByTestId('submit-button')).toBeEnabled();
  const faction = await page.getByTestId('faction-field-select').inputValue();
  const detachment = await page.getByTestId('detachment-field-select').inputValue();

  await foreground(page, name);
  await expect(name).toHaveValue('Copier-coller');
  await expect(page.getByTestId('faction-field-select')).toHaveValue(faction);
  await expect(page.getByTestId('detachment-field-select')).toHaveValue(detachment);
  await expect(page.getByTestId('submit-button')).toBeEnabled();
});

test('reloads the manifest when the catalog version changes on foreground', async ({ page }) => {
  await page.goto(factionUrl);
  await expect(page).toHaveURL(factionUrl);
  await expect(page.getByTestId('datasheet-search')).toBeVisible();
  await page.route('**/data/index.json', async (route) => {
    const response = await route.fetch();
    const index = await response.json();
    await route.fulfill({
      response,
      json: index.map((entry: object) => ({ ...entry, dataVersion: 'updated-version' }))
    });
  });
  const manifest = page.waitForResponse((response) =>
    response.url().endsWith('/data/factions/imperial-agents/faction.json')
  );
  await page.evaluate(showPage, undefined);
  expect((await manifest).ok()).toBe(true);
  await expect(page.getByTestId('datasheet-search')).toBeVisible();
});

test('preserves the search on foreground with a cached index and no network', async ({
  page,
  context
}) => {
  await page.goto(factionUrl);
  await expect(page).toHaveURL(factionUrl);
  const search = page.getByTestId('datasheet-search');
  await search.fill('Assassin');
  await expect(page.locator('a[href*="/datasheet/"]')).toHaveCount(4);
  await context.setOffline(true);
  await foreground(page, search, true);
  await expect(search).toHaveValue('Assassin');
  await expect(page.locator('a[href*="/datasheet/"]')).toHaveCount(4);
});

test('refreshes the offline count after a datasheet is cached in another tab', async ({
  page,
  context
}) => {
  await page.goto(factionUrl);
  await expect(page).toHaveURL(factionUrl);
  await expect(page.getByTestId('datasheet-search')).toBeVisible();
  await page.goto('/settings');
  await expect(page).toHaveURL('/settings');
  const count = page.getByText('Imperial Agents', { exact: true }).locator('..');
  await expect(count).toContainText('faction only');

  const other = await context.newPage();
  const datasheet = `${factionUrl}/datasheet/callidus-assassin`;
  await other.goto(datasheet);
  await expect(other).toHaveURL(datasheet);
  await expect(other.getByRole('heading', { name: 'Callidus Assassin' })).toBeVisible();
  await page.evaluate(showPage, undefined);
  await expect(count).toContainText('1 datasheet');
});
