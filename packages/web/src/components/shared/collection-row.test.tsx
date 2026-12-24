import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { depot } from '@depot/core';
import { TestWrapper } from '@/test/test-utils';
import { mockFactionIndex, mockDatasheet } from '@/test/mock-data';
import CollectionRow from './collection-row';

const unit: depot.CollectionUnit = {
  id: 'one',
  datasheet: mockDatasheet,
  datasheetSlug: mockDatasheet.slug,
  modelCost: { ...mockDatasheet.modelCosts[0], cost: '250' },
  selectedWargear: [],
  state: 'battle-ready'
};
const collection: depot.Collection = {
  id: 'collection',
  name: 'My Tyranids',
  factionId: 'TYR',
  points: { current: 0 },
  items: []
};

describe('CollectionRow', () => {
  it('displays calculated points and preparation from the actual units', () => {
    render(
      <CollectionRow
        collection={{
          ...collection,
          faction: { ...mockFactionIndex, name: 'Tyranids', slug: 'tyranids' },
          items: [
            unit,
            { ...unit, id: 'two', state: 'built', modelCost: { ...unit.modelCost, cost: '500' } }
          ]
        }}
      />,
      { wrapper: TestWrapper }
    );
    const card = screen.getByRole('link', { name: /My Tyranids/ });
    expect(card).toHaveAttribute('href', '/collections/collection');
    expect(card).toHaveAttribute('data-faction', 'tyranids');
    const faction = screen.getByText('Tyranids');
    expect(faction).toHaveClass('text-[var(--faction-accent)]');
    expect(faction.querySelector('.lucide-hexagon')).toHaveAttribute('aria-hidden', 'true');
    expect(card).toHaveTextContent('750 PTS');
    const progress = screen.getByRole('progressbar', { name: '50% ready' });
    expect(progress).toHaveAttribute('aria-valuenow', '50');
    expect(progress.firstElementChild).toHaveStyle({ width: '50%' });
  });

  it('handles an unhydrated empty collection', () => {
    render(<CollectionRow collection={collection} />, { wrapper: TestWrapper });
    expect(screen.getByTestId('collection-preview-card').querySelector('img')).toHaveAttribute(
      'src',
      `${import.meta.env.BASE_URL}faction-emblems/TYR.svg`
    );
    expect(screen.getByTestId('collection-preview-card')).toHaveTextContent('TYR');
    expect(screen.getByTestId('collection-preview-card')).toHaveTextContent('0 PTS');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('uses the slug fallback and includes parade-ready units', () => {
    render(
      <CollectionRow
        collection={{
          ...collection,
          factionSlug: 'unknown',
          items: [unit, { ...unit, id: 'two', state: 'parade-ready' }]
        }}
      />,
      { wrapper: TestWrapper }
    );
    expect(screen.getByTestId('collection-preview-card')).toHaveAttribute(
      'data-faction',
      'unknown'
    );
    expect(screen.getByTestId('collection-preview-card')).toHaveTextContent('unknown');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });
});
