import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TestWrapper } from '@/test/test-utils';
import LibraryCard from './library-card';

const props = {
  name: 'My Army',
  meta: 'Tyranids',
  points: 500,
  viewPath: '/collections/one',
  editPath: '/collections/one',
  noun: 'collection',
  onDelete: vi.fn(async () => {}),
  onDuplicate: vi.fn(async () => {})
};

describe('LibraryCard', () => {
  it('keeps the consultation link independent of the document actions', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<LibraryCard {...props} />, { wrapper: TestWrapper });
    expect(screen.getByRole('link', { name: 'My Army' })).toHaveAttribute('href', props.viewPath);
    fireEvent.click(screen.getByTestId('duplicate-collection-button'));
    expect(props.onDuplicate).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('delete-collection-button'));
    expect(props.onDelete).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByTestId('delete-collection-button'));
    expect(props.onDelete).toHaveBeenCalledTimes(1);
    confirm.mockRestore();
  });

  it('allows consultation in read-only mode while disabling all three actions', () => {
    render(<LibraryCard {...props} readOnly />, { wrapper: TestWrapper });
    expect(screen.getByRole('link', { name: 'My Army' })).toBeVisible();
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
  });
});
