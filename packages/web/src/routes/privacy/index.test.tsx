import { act, render, screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import i18n from '@/i18n';
import { TestWrapper } from '@/test/test-utils';
import Privacy from '.';

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

it('explains optional sync and local deletion in both languages', async () => {
  render(
    <TestWrapper>
      <Privacy />
    </TestWrapper>
  );
  expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Optional sync' })).toBeInTheDocument();
  expect(screen.getByText(/Server copies remain/)).toBeInTheDocument();
  expect(screen.getByText(/December 25, 2026/)).toBeInTheDocument();
  await act(() => i18n.changeLanguage('fr'));
  expect(screen.getByRole('heading', { name: 'Politique de confidentialité' })).toBeInTheDocument();
  expect(document.title).toBe('Politique de confidentialité | Muster');
  expect(screen.getByRole('heading', { name: 'Synchronisation facultative' })).toBeInTheDocument();
  expect(screen.getByText(/Les copies sur le serveur restent/)).toBeInTheDocument();
  expect(screen.getByText(/25 décembre 2026/)).toBeInTheDocument();
  expect(screen.getByText('*.ingest.sentry.io').tagName).toBe('CODE');
  expect(screen.getByRole('link', { name: 'Sentry' })).toHaveAttribute('href', 'https://sentry.io');
});
