import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import FilterBar from '../components/FilterBar.jsx';
import { useDebounce } from '../hooks/useDebounce.js';

const none = { search: '', category: '', location: '', status: '', sort: 'expiry' };

afterEach(() => vi.useRealTimers());

test.each([
  ['Category', 'dairy', { category: 'dairy' }],
  ['Location', 'freezer', { location: 'freezer' }],
  ['Status', 'expiring_soon', { status: 'expiring_soon' }],
  ['Sort by', 'name', { sort: 'name' }],
])('choosing a %s reports only that change', async (label, value, expected) => {
  const onChange = vi.fn();
  render(<FilterBar filters={none} onChange={onChange} />);
  await userEvent.selectOptions(screen.getByLabelText(label), value);
  expect(onChange).toHaveBeenCalledExactlyOnceWith(expected);
});

test('typing in search reports the text', async () => {
  const onChange = vi.fn();
  render(<FilterBar filters={none} onChange={onChange} />);
  await userEvent.type(screen.getByLabelText('Search'), 'm');
  expect(onChange).toHaveBeenCalledWith({ search: 'm' });
});

test('Clear filters appears only when something is filtered', async () => {
  const onChange = vi.fn();
  const { rerender } = render(<FilterBar filters={none} onChange={onChange} />);
  expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();

  rerender(<FilterBar filters={{ ...none, status: 'expired' }} onChange={onChange} />);
  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(onChange).toHaveBeenCalledWith({ search: '', category: '', location: '', status: '' });
});

test('useDebounce waits 300 ms after the last change', () => {
  vi.useFakeTimers();
  const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
    initialProps: { value: '' },
  });

  rerender({ value: 'mi' });
  act(() => vi.advanceTimersByTime(200));
  rerender({ value: 'milk' });
  act(() => vi.advanceTimersByTime(299));
  expect(result.current).toBe('');

  act(() => vi.advanceTimersByTime(1));
  expect(result.current).toBe('milk');
});
