import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

// axios ships ESM, which CRA's Jest cannot parse; replace it with one shared stub client so the
// real services/api.js loads and no test touches the network.
jest.mock('axios', () => {
  const http = { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn(),
    interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } } };
  return { __esModule: true, default: { create: () => http } };
});
const mockHttp = require('axios').default.create();
jest.mock('./hooks/useWebSocket', () => ({
  useWebSocket: () => ({ connected: false, liveEvents: [], liveAlerts: [] }),
}));

const signInButton = () => screen.findByRole('button', { name: /sign in to siem/i });

beforeEach(() => {
  localStorage.clear();
  ['get', 'post', 'put', 'patch', 'delete'].forEach(m => mockHttp[m].mockReset());
});

test('shows the login page when there is no session', async () => {
  render(<App />);
  expect(await signInButton()).toBeInTheDocument();
  expect(mockHttp.get).not.toHaveBeenCalled();
});

test('a stored token the server rejects is dropped and the login page shown', async () => {
  localStorage.setItem('siem_token', 'stale');
  mockHttp.get.mockRejectedValue(new Error('401'));
  render(<App />);
  await waitFor(() => expect(localStorage.getItem('siem_token')).toBeNull());
  expect(await signInButton()).toBeInTheDocument();
  expect(mockHttp.get).toHaveBeenCalledWith('/auth/me');
});
