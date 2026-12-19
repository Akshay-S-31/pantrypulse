import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import DaysStamp from '../components/DaysStamp.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { isoDay } from '../utils/dates.js';

test.each([
  ['fresh', 'Fresh'],
  ['expiring_soon', 'Expiring soon'],
  ['expired', 'Expired'],
])('%s is shown as the text "%s"', (status, text) => {
  render(<StatusBadge status={status} quantity={1} />);
  expect(screen.getByText(text).className).toContain(status);
});

test('a used-up item says so, whatever its date', () => {
  render(<StatusBadge status="expired" quantity={0} />);
  expect(screen.getByText('Used up')).toBeInTheDocument();
  expect(screen.queryByText('Expired')).not.toBeInTheDocument();
});

test.each([
  [-2, '2 days ago'],
  [-1, '1 day ago'],
  [0, 'Today'],
  [1, '1 day left'],
  [5, '5 days left'],
])('an expiry %i days from today reads "%s"', (days, text) => {
  render(<DaysStamp expiryDate={`${isoDay(days)}T00:00:00.000Z`} status="fresh" />);
  expect(screen.getByRole('paragraph')).toHaveTextContent(text);
});
