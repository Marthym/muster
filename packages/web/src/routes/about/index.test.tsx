import { act, render, screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import i18n from '@/i18n';
import { TestWrapper } from '@/test/test-utils';
import About from '.';

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

it('translates the mounted page and title while preserving attribution and links', async () => {
  render(
    <TestWrapper>
      <About />
    </TestWrapper>
  );
  expect(screen.getByRole('heading', { name: 'About Muster' })).toBeInTheDocument();
  expect(screen.getByText(/Muster is a fork of Depot/)).toHaveTextContent('Tactical Command');
  expect(screen.getByRole('heading', { name: 'About Depot' })).toBeInTheDocument();
  expect(
    screen.getByRole('link', { name: 'View the Muster repository on GitHub' })
  ).toHaveAttribute('href', 'https://github.com/Marthym/muster');
  await act(() => i18n.changeLanguage('fr'));
  expect(screen.getByRole('heading', { name: 'À propos de Muster' })).toBeInTheDocument();
  expect(document.title).toBe('À propos de Muster');
  expect(screen.getByText(/Muster est un fork de Depot/)).toHaveTextContent('Tactical Command');
  expect(screen.getByRole('heading', { name: 'À propos de Depot' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Voir le dépôt de Muster sur GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Marthym/muster'
  );
  expect(screen.getByText(/Je suis Francois/)).toHaveTextContent(
    'Catachan Jungle Fighters Battle Force'
  );
  expect(screen.getByRole('link', { name: 'Voir le dépôt de Depot sur GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/fjlaubscher/depot'
  );
  expect(screen.getByRole('link', { name: 'francoisjlaubscher@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:francoisjlaubscher@gmail.com'
  );
});
