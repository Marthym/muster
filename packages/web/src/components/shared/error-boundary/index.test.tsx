import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TestWrapper } from '@/test/test-utils';
import { ErrorBoundary } from './index';

it('logs render errors locally and lets the user retry', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const error = new Error('render failure');
  let broken = true;
  const Content = () => {
    if (broken) throw error;
    return <p>Recovered</p>;
  };

  try {
    render(
      <ErrorBoundary>
        <Content />
      </ErrorBoundary>,
      { wrapper: TestWrapper }
    );
    expect(log).toHaveBeenCalledWith('Error caught by boundary:', error, expect.any(Object));
    expect(screen.getByText(/render failure/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
    broken = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(screen.getByText('Recovered')).toBeInTheDocument();
  } finally {
    log.mockRestore();
  }
});
