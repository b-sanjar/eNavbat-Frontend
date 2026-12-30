import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import authReducer from '../store/authSlice';
import type { User } from '../types';

interface Options {
  /** Signed-in user, or none. */
  user?: User | null;
  /** Address to start on. */
  path?: string;
  /** Extra routes, e.g. the pages a redirect leads to. */
  routes?: Array<{ path: string; element: React.ReactNode }>;
}

/** Renders a page with its own store and router, the way the app does. */
export const renderPage = (element: React.ReactNode, { user = null, path = '/', routes = [] }: Options = {}) => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: { user, token: user ? 'test-token' : null, isAuthenticated: Boolean(user), loading: false },
    },
  });
  // A fresh cache per test, without retries, so failures show at once.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(
    <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={path} element={element} />
          {routes.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Routes>
      </MemoryRouter>
    </Provider>
    </QueryClientProvider>
  );
  return { store, queryClient, ...view };
};

export const testUser = (role: User['role']): User =>
  ({
    id: '64b7f0c2a1b2c3d4e5f60718',
    firstName: 'Ali',
    lastName: 'Valiyev',
    email: 'ali@example.com',
    phone: '+998901234567',
    role,
    createdAt: '2026-12-01T00:00:00.000Z',
  }) as User;
