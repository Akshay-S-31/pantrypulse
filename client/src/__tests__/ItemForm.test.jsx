import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import ItemForm from '../components/ItemForm.jsx';
import { isoDay } from '../utils/dates.js';

const existing = {
  id: '1',
  name: 'Milk',
  category: 'dairy',
  quantity: 2,
  unit: 'l',
  expiryDate: `${isoDay(-2)}T00:00:00.000Z`,
  location: 'fridge',
  notes: '',
  autoRestock: false,
};

function renderForm(props = {}) {
  const onSubmit = props.onSubmit ?? vi.fn().mockResolvedValue();
  render(<ItemForm onCancel={() => {}} {...props} onSubmit={onSubmit} />);
  return { onSubmit, user: userEvent.setup() };
}

const setDate = async (user, value) => {
  const input = screen.getByLabelText('Expiry date');
  await user.clear(input);
  if (value) await user.type(input, value);
};

test('shows an error next to each missing field and does not submit', async () => {
  const { onSubmit, user } = renderForm();
  await user.clear(screen.getByLabelText('Quantity'));
  await user.click(screen.getByRole('button', { name: 'Add item' }));

  expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Name is required');
  expect(screen.getByLabelText('Name')).toBeInvalid();
  expect(screen.getByLabelText('Quantity')).toHaveAccessibleDescription(/quantity of 0 or more/);
  expect(screen.getByLabelText('Expiry date')).toHaveAccessibleDescription(/required/);
  expect(onSubmit).not.toHaveBeenCalled();
});

test('rejects a negative quantity and a past date on a new item', async () => {
  const { onSubmit, user } = renderForm();
  await user.type(screen.getByLabelText('Name'), 'Milk');
  await user.clear(screen.getByLabelText('Quantity'));
  await user.type(screen.getByLabelText('Quantity'), '-1');
  await setDate(user, isoDay(-1));
  await user.click(screen.getByRole('button', { name: 'Add item' }));

  expect(screen.getByLabelText('Quantity')).toBeInvalid();
  expect(screen.getByText('Expiry date cannot be in the past')).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test('submits a valid item with the quantity as a number', async () => {
  const { onSubmit, user } = renderForm();
  await user.type(screen.getByLabelText('Name'), 'Rice');
  await user.clear(screen.getByLabelText('Quantity'));
  await user.type(screen.getByLabelText('Quantity'), '1.5');
  await user.selectOptions(screen.getByLabelText('Unit'), 'kg');
  await user.selectOptions(screen.getByLabelText('Category'), 'grains');
  await setDate(user, isoDay(30));
  await user.click(screen.getByRole('button', { name: 'Add item' }));

  expect(onSubmit).toHaveBeenCalledWith({
    name: 'Rice',
    quantity: 1.5,
    unit: 'kg',
    category: 'grains',
    location: 'pantry',
    expiryDate: isoDay(30),
    notes: '',
    autoRestock: true,
  });
});

test('fills in an existing item and accepts its past date', async () => {
  const { onSubmit, user } = renderForm({ item: existing });
  expect(screen.getByLabelText('Name')).toHaveValue('Milk');
  expect(screen.getByRole('checkbox')).not.toBeChecked();

  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'Milk', quantity: 2, expiryDate: isoDay(-2) })
  );
});

test('shows errors returned by the API and lets the user try again', async () => {
  const apiError = {
    response: {
      data: {
        error: {
          message: 'Validation failed',
          details: [{ field: 'name', message: 'Name is not allowed' }],
        },
      },
    },
  };
  const { user } = renderForm({ item: existing, onSubmit: vi.fn().mockRejectedValue(apiError) });
  await user.click(screen.getByRole('button', { name: 'Save changes' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Validation failed');
  expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Name is not allowed');
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
});
