import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import type {
  BookmarkRemoteState,
  BookmarkWriteRequest,
  LanguagePreferenceState,
  LanguagePreferenceWrite,
  depot
} from '@depot/core';

const auth = '/src/auth/index.ts';
const storage = '/src/data/offline-storage.ts';
const session = '/src/data/personal-session.ts';
const fixtures = '/e2e/sync-fixtures.ts';
const sync = '/src/data/sync/roster-sync-run.ts';
const now = Date.parse('2026-12-02T10:00:00Z');
const interval = 20 * 60000;

const bookmark = (factionSlug: string, name: string): depot.Bookmark => ({
  id: `faction:${factionSlug}`,
  kind: 'faction',
  factionSlug,
  name,
  createdAt: new Date(now - 1000).toISOString()
});
const desktopBookmark = bookmark('space-marines', 'Space Marines');
const phoneBookmark = bookmark('orks', 'Orks');
const fields = { schemaVersion: 1, kind: 'bookmark', edition: 'wh40k11ed' } as const;

test.use({ locale: 'en-GB', serviceWorkers: 'block' });

async function wire(
  context: BrowserContext,
  remote: Map<string, BookmarkRemoteState>,
  operations: string[],
  lose?: () => boolean,
  language?: { value: LanguagePreferenceState | null }
) {
  await context.route(`**${auth}*`, (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `
        export const authProvider = 'google', isAuthCallback = () => false;
        export const initializeAuth = async () => {};
        const authState = { status: 'disabled', enabled: false, identity: null, error: null };
        export const getAuthState = () => authState;
        export const subscribeAuth = () => () => {};
        export const connect = async () => {}, disable = connect, disconnect = connect;
        export function withSyncSession(attempt, work, signal) {
          signal.throwIfAborted();
          if (attempt.scope.accountId !== 'test-account') throw Error('connection_required');
          const empty = () => Promise.resolve(Response.json({ ids: [], nextCursor: null }));
          const path = '/api/sync/bookmarks';
          return work({
            signal,
            getLanguage: () => fetch('/api/sync/preferences/language', { signal }),
            putLanguage: body => fetch('/api/sync/preferences/language', { method: 'PUT', body, signal }), listRosters: empty, listCollections: empty,
            listBookmarks: cursor => fetch(path + (cursor ? '?' + new URLSearchParams({ cursor }) : ''), { signal }),
            getBookmark: id => fetch(path + '/' + id, { signal }),
            putBookmark: (id, body) => fetch(path + '/' + id, { method: 'PUT', body, signal }),
            requireConnection() { throw Error('connection_required'); }
          });
        }
      `
    })
  );
  await context.route('**/api/sync/preferences/language', async (route) => {
    if (route.request().method() === 'GET')
      return language?.value
        ? route.fulfill({ json: language.value })
        : route.fulfill({ status: 404, json: { error: 'not_found' } });
    if (!language) throw new Error('Unexpected preference write');
    const { operationId, expectedRevision, ...body } = route
      .request()
      .postDataJSON() as LanguagePreferenceWrite;
    if ((language.value?.revision ?? null) !== expectedRevision)
      return route.fulfill({ status: 412, json: { error: 'revision_conflict' } });
    language.value = { ...body, revision: operationId };
    return route.fulfill({ json: { id: 'language', operationId, revision: operationId } });
  });
  await context.route('**/api/sync/bookmarks**', async (route) => {
    const url = new URL(route.request().url());
    const id = url.pathname.split('/')[4];
    if (!id) {
      operations.push('list');
      return route.fulfill({ json: { ids: [...remote.keys()], nextCursor: null } });
    }
    const current = remote.get(id);
    if (route.request().method() === 'GET')
      return current
        ? route.fulfill({ json: current })
        : route.fulfill({ status: 404, json: { error: 'not_found' } });
    operations.push('put:' + id);
    const { operationId, expectedRevision, ...body } = route
      .request()
      .postDataJSON() as BookmarkWriteRequest;
    if ((current?.revision ?? null) !== expectedRevision)
      return route.fulfill({ status: 412, json: { error: 'revision_conflict' } });
    remote.set(id, { ...body, revision: operationId });
    if (lose?.()) return route.abort();
    return route.fulfill({ json: { id, operationId, revision: operationId } });
  });
}

async function attach(page: Page, initial: depot.Bookmark[] = [], settings?: depot.Settings) {
  await page.goto('/data/index.json');
  await page.clock.setFixedTime(now);
  await page.evaluate(
    async ({ storage, session, fixtures, initial, settings }) => {
      const { offlineStorage } = await import(storage);
      if (initial.length)
        await offlineStorage.setBookmarks(initial, await offlineStorage.getPersonalState());
      if (settings) await offlineStorage.setSettings(settings);
      await (await import(session)).changePersonalAccount('test-account', 'google');
      await (await import(fixtures)).markReconciled();
    },
    { storage, session, fixtures, initial, settings }
  );
}

async function cycle(page: Page, at = now) {
  await page.clock.setFixedTime(at);
  return page.evaluate(
    async ({ session, sync }) => {
      const { initializePersonalSession, getPersonalSession } = await import(session);
      await initializePersonalSession();
      return (await import(sync)).runRosterSyncCycle(
        getPersonalSession().scope,
        new AbortController().signal
      );
    },
    { session, sync }
  );
}

const toggle = (page: Page, bookmark: depot.Bookmark) =>
  page.evaluate(
    async ({ storage, bookmark }) => {
      const { offlineStorage } = await import(storage);
      return offlineStorage.toggleBookmark(bookmark, await offlineStorage.getPersonalState());
    },
    { storage, bookmark }
  );

test('merges existing favorites across devices and refreshes the other tab', async ({
  context,
  page,
  browser
}) => {
  const remote = new Map<string, BookmarkRemoteState>();
  const operations: string[] = [];
  await wire(context, remote, operations);
  await attach(page, [desktopBookmark]);
  expect(operations).toEqual([]);
  expect(await cycle(page)).toBe('complete');
  expect(operations).toEqual(['list', 'put:' + desktopBookmark.id]);
  expect(remote.get(desktopBookmark.id)?.updatedAt).toBeNull();

  const phone = await browser.newContext({ locale: 'en-GB', serviceWorkers: 'block' });
  await wire(phone, remote, operations);
  const handset = await phone.newPage();
  await attach(handset);
  const other = await phone.newPage();
  await other.goto('/');
  const favorites = other.getByTestId('bookmarks-section');
  const factionTab = await phone.newPage();
  await factionTab.goto('/faction/space-marines');
  const action = factionTab.getByTestId('bookmark-faction-button');
  await expect(action).toHaveAttribute('aria-label', 'Bookmark faction');
  await expect(favorites).toHaveCount(0);
  expect(await cycle(handset)).toBe('complete');
  await expect(favorites.getByText('Space Marines')).toBeVisible();
  await expect(action).toHaveAttribute('aria-label', 'Remove bookmark');
  await factionTab.close();

  await phone.setOffline(true);
  const toggles = await Promise.all([
    toggle(handset, phoneBookmark),
    toggle(handset, phoneBookmark)
  ]);
  expect(toggles.sort()).toEqual([false, true]);
  await expect(favorites.getByText('Orks')).toHaveCount(0);
  expect(await toggle(handset, phoneBookmark)).toBe(true);
  await expect(favorites.getByText('Orks')).toBeVisible();
  expect(remote.has(phoneBookmark.id)).toBe(false);
  await phone.setOffline(false);
  expect(await cycle(handset, now + interval)).toBe('complete');

  await page.goto('/');
  expect(await cycle(page, now + interval)).toBe('complete');
  await expect(page.getByTestId('bookmarks-section').getByText('Orks')).toBeVisible();
  await phone.close();
});

test('preserves a removal made during the first read and rechecks revisions after a choice', async ({
  context,
  page
}) => {
  const id = desktopBookmark.id;
  const revision = () => crypto.randomUUID();
  const added = () => ({
    ...fields,
    bookmark: desktopBookmark,
    updatedAt: null,
    revision: revision()
  });
  const remote = new Map<string, BookmarkRemoteState>([[id, added()]]);
  const operations: string[] = [];
  await wire(context, remote, operations);
  await attach(page, [desktopBookmark]);
  const listStarted = Promise.withResolvers<void>();
  const allowList = Promise.withResolvers<void>();
  await context.route(
    '**/api/sync/bookmarks',
    async (route) => {
      listStarted.resolve();
      await allowList.promise;
      await route.fallback();
    },
    { times: 1 }
  );
  const first = cycle(page);
  await listStarted.promise;
  expect(await toggle(page, desktopBookmark)).toBe(false);
  allowList.resolve();
  expect(await first).toBe('idle');
  expect(operations).toEqual(['list']);

  await page.goto('/settings');
  const conflict = page.getByRole('group', { name: 'Space Marines' });
  await expect(conflict.getByText('Modification date unknown')).toBeVisible();
  await expect(conflict.getByText('Removed')).toBeVisible();
  await conflict.getByRole('button', { name: 'Keep on this device' }).click();
  await expect(conflict).toHaveCount(0);
  remote.set(id, added());
  expect(await cycle(page, now + interval)).toBe('idle');
  await expect(conflict).toBeVisible();
  await conflict.getByRole('button', { name: 'Keep server version' }).click();
  await expect(conflict).toHaveCount(0);
  await page.goto('/');
  await expect(page.getByTestId('bookmarks-section').getByText('Space Marines')).toBeVisible();
});

test('keeps a second edit when the first PUT was committed but its response was lost', async ({
  context,
  page
}) => {
  const remote = new Map<string, BookmarkRemoteState>();
  const operations: string[] = [];
  let lose = true;
  await wire(context, remote, operations, () => {
    const lost = lose;
    lose = false;
    return lost;
  });
  await attach(page, [desktopBookmark]);
  expect(await cycle(page)).toBe('retry');
  expect(remote.get(desktopBookmark.id)).toMatchObject({ bookmark: desktopBookmark });
  await toggle(page, desktopBookmark);
  expect(await cycle(page, now + interval)).toBe('more');
  expect(remote.get(desktopBookmark.id)).toMatchObject({ bookmark: desktopBookmark });
  expect(await cycle(page, now + 2 * interval)).toBe('complete');
  expect(remote.get(desktopBookmark.id)).toMatchObject({ deleted: true });
  expect(operations.filter((operation) => operation.startsWith('put:'))).toHaveLength(2);
});

test('migrates only language and follows the already confirmed revision during a concurrent change', async ({
  context,
  page,
  browser
}) => {
  const language: { value: LanguagePreferenceState | null } = { value: null };
  const bookmarks = new Map<string, BookmarkRemoteState>();
  await wire(context, bookmarks, [], undefined, language);
  await attach(page, [], { language: 'fr', theme: 'dark', showLegends: true });
  expect(await cycle(page)).toBe('complete');
  expect(language.value).toMatchObject({ language: 'fr', updatedAt: null });

  const other = await browser.newContext({ locale: 'en-GB', serviceWorkers: 'block' });
  await wire(other, bookmarks, [], undefined, language);
  const handset = await other.newPage();
  await attach(handset, [], { language: 'en', theme: 'light', showLegends: false });
  expect(await cycle(handset)).toBe('complete');
  const get = (device: Page) =>
    device.evaluate(
      async (storage) => (await import(storage)).offlineStorage.getSettings(),
      storage
    );
  expect(await get(handset)).toMatchObject({
    language: 'fr',
    theme: 'light',
    showLegends: false,
    syncEnabled: true
  });

  const change = (device: Page, language: depot.Settings['language']) =>
    device.evaluate(
      async ({ storage, language }) => {
        const { offlineStorage } = await import(storage);
        await offlineStorage.setSettings(
          { ...(await offlineStorage.getSettings()), language },
          true
        );
      },
      { storage, language }
    );
  const handsetTab = await other.newPage();
  await handsetTab.goto('/settings');
  const selector = handsetTab.locator('#interface-language');
  await expect(selector).toHaveValue('fr');
  await change(page, 'auto');
  await change(handset, 'en');
  await expect(selector).toHaveValue('en');
  expect(await cycle(page, now + interval)).toBe('complete');
  expect(language.value).toMatchObject({ language: 'auto' });
  expect(await cycle(handset, now + interval)).toBe('complete');
  await expect(selector).toHaveValue('auto');
  expect(await get(handset)).toMatchObject({
    language: 'auto',
    theme: 'light',
    showLegends: false
  });
  await other.close();
});

test('ignores a bookmark response from the previous account after detaching', async ({
  context,
  page
}) => {
  const remote = new Map<string, BookmarkRemoteState>([
    [
      phoneBookmark.id,
      { ...fields, bookmark: phoneBookmark, updatedAt: null, revision: crypto.randomUUID() }
    ]
  ]);
  await wire(context, remote, []);
  await attach(page, [desktopBookmark]);
  const sent = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  await context.route('**/api/sync/bookmarks/' + phoneBookmark.id, async (route) => {
    sent.resolve();
    await release.promise;
    await route.fallback().catch(() => {});
  });
  const first = cycle(page);
  await sent.promise;
  try {
    await page.evaluate(async (session) => {
      const { changePersonalAccount } = await import(session);
      await changePersonalAccount(null);
      await changePersonalAccount('another-account', 'google');
    }, session);
  } finally {
    release.resolve();
  }
  expect(await first).toBe('cancelled');
  const bookmarks = await page.evaluate(
    async (storage) => (await import(storage)).offlineStorage.getBookmarks(),
    storage
  );
  expect(bookmarks).toEqual([desktopBookmark]);
});
