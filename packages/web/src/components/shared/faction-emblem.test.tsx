import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { FactionEmblem } from './faction-emblem';

it('shows only the current faction mask after its image loads', () => {
  const { container, rerender } = render(<FactionEmblem factionId="TYR" className="size-8" />);
  const tyranids = container.querySelector('img')!;
  expect(tyranids).toHaveAttribute('src', `${import.meta.env.BASE_URL}faction-emblems/TYR.svg`);
  expect(container.querySelector('.lucide-shield')).toBeInTheDocument();

  fireEvent.load(tyranids);
  expect(container.querySelector('.lucide-shield')).toBeNull();
  expect(container.querySelector<HTMLElement>('[style]')?.style.maskImage).toContain('TYR.svg');

  rerender(<FactionEmblem factionId="SM" className="size-8" />);
  const marines = container.querySelector('img')!;
  expect(marines).toHaveAttribute('src', `${import.meta.env.BASE_URL}faction-emblems/SM.svg`);
  expect(container.querySelector('.lucide-shield')).toBeInTheDocument();
  fireEvent.error(marines);
  expect(container.querySelector('.lucide-shield')).toBeInTheDocument();
  expect(container.querySelector('[style]')).toBeNull();
});

it('ignores a late load from the previous faction', () => {
  const { container, rerender } = render(<FactionEmblem factionId="TYR" className="size-8" />);
  const previous = container.querySelector('img')!;
  rerender(<FactionEmblem factionId="SM" className="size-8" />);
  fireEvent.load(previous);
  expect(container.querySelector('.lucide-shield')).toBeInTheDocument();
  fireEvent.load(container.querySelector('img')!);
  expect(container.querySelector<HTMLElement>('[style]')?.style.maskImage).toContain('SM.svg');
});

it('keeps the decorative shield without requesting an unknown emblem', () => {
  const { container } = render(<FactionEmblem factionId="unknown" className="size-8" />);
  expect(container.querySelector('img')).toBeNull();
  expect(container.querySelector('.lucide-shield')).toHaveAttribute('aria-hidden', 'true');
});
