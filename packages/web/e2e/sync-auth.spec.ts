import { expect, test, type Page } from '@playwright/test';
import { createRoster } from './utils';

test.skip(
  !process.env.WEB_BASE_URL || process.env.SYNC_AUTH_E2E !== '1',
  'Requires the local sync gateway and Keycloak'
);
test.use({ trace: 'off', video: 'off', screenshot: 'off', locale: 'en-GB' });
const connected = (page: Page) => expect(page.getByTestId('sync-status')).toHaveText('Connected.');
async function login(page: Page, account = 'alice') {
  const settingsUrl = new URL('/settings', page.url()).href;
  await page.getByRole('button', { name: 'Connect', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.locator('#username').fill(account);
  await page.locator('#password').fill(`${account}-dev-only`);
  await page.locator('#rememberMe').check();
  await page.locator('#kc-login').click();
  await expect(page).toHaveURL(settingsUrl);
  await connected(page);
}
async function settings(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open('depot-offline');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject();
    });
    const values = await new Promise<Record<string, unknown>>((resolve, reject) => {
      const read = db.transaction('settings').objectStore('settings').get('settings');
      read.onsuccess = () => resolve(read.result);
      read.onerror = () => reject();
    });
    db.close();
    return values;
  });
}

test('guest, login, Remember Me, expiry, manual reconnect, logout and offline use preserve guest data', async ({
  browser
}) => {
  test.setTimeout(120_000);
  const options = {
    baseURL: process.env.WEB_BASE_URL,
    locale: 'en-GB',
    viewport: { width: 390, height: 844 },
    serviceWorkers: 'allow' as const
  };
  let context = await browser.newContext(options);
  let page = await context.newPage();
  const privateRequests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.port === '8080' || url.pathname.startsWith('/api/sync'))
      privateRequests.push(url.pathname);
  });
  await page.goto('/settings');
  await expect(page.getByTestId('sync-status')).toHaveText('Account connection is disabled.');
  expect(privateRequests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open('depot-offline');
      open.onsuccess = () => resolve(open.result);
    });
    await new Promise<void>((resolve) => {
      const tx = db.transaction('userData', 'readwrite');
      tx.objectStore('userData').put([{ id: 'guest-marker', name: 'Guest bookmark' }], 'bookmarks');
      tx.oncomplete = () => resolve();
    });
    db.close();
  });
  await login(page);
  expect((await settings(page)).syncEnabled).toBe(true);
  const assertPrivateStorage = async () => {
    expect(
      await page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve) => {
          const open = indexedDB.open('depot-offline');
          open.onsuccess = () => resolve(open.result);
        });
        const result = await new Promise<unknown>((resolve) => {
          const r = db.transaction('userData').objectStore('userData').get('bookmarks');
          r.onsuccess = () => resolve(r.result);
        });
        db.close();
        return result;
      })
    ).toEqual([{ id: 'guest-marker', name: 'Guest bookmark' }]);
    expect(
      await page.evaluate(() =>
        [localStorage, sessionStorage].every((storage) =>
          Object.values(storage).every((value) => !/eyJ[\w-]+\.[\w-]+\.[\w-]+/.test(value))
        )
      )
    ).toBe(true);
    expect(
      await page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const open = indexedDB.open('depot-offline');
          open.onsuccess = () => resolve(open.result);
          open.onerror = () => reject(open.error);
        });
        try {
          const personalStores = Array.from(db.objectStoreNames).filter(
            (store) => !['factionIndex', 'factionManifests', 'datasheets'].includes(store)
          );
          const tx = db.transaction(personalStores);
          const records = await Promise.all(
            personalStores.map(
              (store) =>
                new Promise<unknown[]>((resolve, reject) => {
                  const read = tx.objectStore(store).getAll();
                  read.onsuccess = () => resolve(read.result);
                  read.onerror = () => reject(read.error);
                })
            )
          );
          return /eyJ[\w-]+\.[\w-]+\.[\w-]+/.test(JSON.stringify(records));
        } finally {
          db.close();
        }
      })
    ).toBe(false);
    expect(
      await page.evaluate(async () => {
        const urls = (
          await Promise.all(
            (await caches.keys()).map(async (key) => (await caches.open(key)).keys())
          )
        ).flat();
        return urls.some((entry) =>
          /\/api\/sync|[?#].*(code|access_token|id_token)=/.test(entry.url)
        );
      })
    ).toBe(false);
  };
  await assertPrivateStorage();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  // Only cookies cross browser contexts. The confirmed preference models the durable local database.
  const cookies = await context.cookies();
  await context.close();
  context = await browser.newContext(options);
  await context.addCookies(cookies);
  page = await context.newPage();
  await page.clock.install();
  await page.goto('/settings');
  await expect(page.getByTestId('sync-status')).toHaveText('Account connection is disabled.');
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open('depot-offline');
      open.onsuccess = () => resolve(open.result);
    });
    await new Promise<void>((resolve) => {
      const tx = db.transaction(['settings', 'userData'], 'readwrite');
      tx.objectStore('userData').put([{ id: 'guest-marker', name: 'Guest bookmark' }], 'bookmarks');
      tx.objectStore('settings').put({ syncEnabled: true }, 'settings');
      tx.oncomplete = () => resolve();
    });
    db.close();
  });
  await page.reload();
  await connected(page);
  // Invalidate the real server session through Keycloak's account console logout.
  const provider = await context.newPage();
  await provider.goto(
    'http://localhost:8080/realms/muster-dev/protocol/openid-connect/logout?client_id=muster-web&post_logout_redirect_uri=http%3A%2F%2Flocalhost%3A8788%2Fsettings'
  );
  await provider.getByRole('button', { name: /logout|log out/i }).click();
  await provider.close();
  await page.clock.fastForward(310_000);
  await expect(page.getByTestId('sync-status')).toHaveText('Connection required.');
  await login(page);
  await page.getByRole('button', { name: 'Disable', exact: true }).click();
  await expect(page.getByTestId('sync-status')).toHaveText('Account connection is disabled.');
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
  await connected(page);
  await Promise.all([
    page.waitForEvent('framenavigated', { predicate: (frame) => frame === page.mainFrame() }),
    page.getByRole('button', { name: 'Disconnect', exact: true }).click()
  ]);
  const confirm = page.getByRole('button', { name: /logout|log out/i });
  if (await confirm.isVisible()) await confirm.click();
  await expect(page).toHaveURL('http://localhost:8788/settings');
  await expect(page.getByTestId('sync-status')).toHaveText('Account connection is disabled.');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('sync-status')).toHaveText('Account connection is disabled.');
  await assertPrivateStorage();
  await context.close();
});

test('a new browser restores the current roster for the same account and another account cannot see it', async ({
  browser
}) => {
  test.setTimeout(120_000);
  const options = { baseURL: process.env.WEB_BASE_URL, locale: 'en-GB' };
  const writer = await browser.newContext(options);
  const reader = await browser.newContext(options);
  const otherAccount = await browser.newContext(options);
  const desktop = await writer.newPage();
  const phone = await reader.newPage();
  const other = await otherAccount.newPage();
  try {
    const { rosterName, rosterBaseUrl } = await createRoster(desktop);
    const id = rosterBaseUrl.split('/').pop()!;
    await desktop.goto('/settings');
    const sent = desktop.waitForResponse(
      (response) =>
        response.url().endsWith('/api/sync/rosters/' + id) &&
        response.request().method() === 'PUT' &&
        response.status() === 200
    );
    await login(desktop);
    expect((await sent).headers()['cache-control']).toBe('no-store');

    await phone.goto('/settings');
    const received = phone.waitForResponse(
      (response) =>
        response.url().endsWith('/api/sync/rosters/' + id) &&
        response.request().method() === 'GET' &&
        response.status() === 200
    );
    await login(phone);
    expect((await received).headers()['cache-control']).toBe('no-store');
    await expect
      .poll(() =>
        phone.evaluate(
          (id) =>
            new Promise((resolve) => {
              const open = indexedDB.open('depot-offline');
              open.onsuccess = () => {
                const db = open.result;
                const read = db.transaction('rosters').objectStore('rosters').get(id);
                read.onsuccess = () => {
                  db.close();
                  resolve(read.result?.name);
                };
                read.onerror = () => {
                  db.close();
                  resolve(null);
                };
              };
              open.onerror = () => resolve(null);
            }),
          id
        )
      )
      .toBe(rosterName);
    await phone.goto(rosterBaseUrl);
    await expect(phone.getByRole('heading', { name: rosterName })).toBeVisible();

    await other.goto('/settings');
    const listed = other.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/sync/rosters' &&
        response.request().method() === 'GET' &&
        response.status() === 200
    );
    await login(other, 'bob');
    expect((await (await listed).json()).ids).not.toContain(id);
  } finally {
    await Promise.all([writer.close(), reader.close(), otherAccount.close()]);
  }
});

test('a cancelled sign-in leaves synchronization disabled and sends no private request', async ({
  page
}) => {
  const transfers: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith('/api/sync/')) transfers.push(pathname);
  });
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(page).toHaveURL(/\/protocol\/openid-connect\/auth\?/);
  const authorization = new URL(page.url());
  const callback = new URL(authorization.searchParams.get('redirect_uri')!);
  callback.hash = new URLSearchParams({
    error: 'access_denied',
    state: authorization.searchParams.get('state')!
  }).toString();
  await page.goto(callback.href);
  await expect(page).toHaveURL(new URL('/settings', callback).href);
  await expect(page.getByTestId('sync-status')).toHaveText('Connection failed. You can try again.');
  expect((await settings(page))?.syncEnabled ?? false).toBe(false);
  expect(transfers).toEqual([]);
});
