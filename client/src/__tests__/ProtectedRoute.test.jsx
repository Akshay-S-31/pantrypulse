import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';
import * as authApi from '../api/auth.js';
import { api } from '../api/client.js';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';

vi.mock('../api/auth.js');

function LoginStub() {
  return <p>Login page, came from {useLocation().state?.from.pathname}</p>;
}

function renderApp() {
  render(
    <MemoryRouter initialEntries={['/pantry']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginStub />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/pantry" element={<p>Secret pantry</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));

test('waits for the session check, then shows the page to a logged-in user', async () => {
  authApi.getMe.mockResolvedValue({ name: 'Ann' });
  renderApp();
  expect(screen.getByRole('status')).toHaveTextContent('Loading');
  expect(await screen.findByText('Secret pantry')).toBeInTheDocument();
});

test('redirects to login and remembers the page when logged out', async () => {
  authApi.getMe.mockRejectedValue(new Error('401'));
  renderApp();
  expect(await screen.findByText('Login page, came from /pantry')).toBeInTheDocument();
  expect(screen.queryByText('Secret pantry')).not.toBeInTheDocument();
});

test('a 401 from any later API call sends the user to login', async () => {
  authApi.getMe.mockResolvedValue({ name: 'Ann' });
  renderApp();
  await screen.findByText('Secret pantry');

  // Replace the network layer only, so the real interceptor runs.
  const adapter = () => Promise.reject({ response: { status: 401 } });
  await act(() => api.get('/pantry', { adapter }).catch(() => {}));

  expect(screen.getByText(/Login page/)).toBeInTheDocument();
});
