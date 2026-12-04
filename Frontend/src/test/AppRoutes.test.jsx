import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import AppRoutes from '../routes/AppRoutes';

vi.mock('../pages/auth/Login', () => ({ default: () => <div>Page Login</div> }));
vi.mock('../pages/dashboard/Dashboard', () => ({
  default: () => {
    const { user } = mockUseAuth();
    const { Navigate } = require('react-router-dom');
    if (user?.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user?.role === 'GESTIONNAIRE') return <Navigate to="/manager" replace />;
    if (user?.role === 'UTILISATEUR') return <Navigate to="/client" replace />;
    return <div>Dashboard</div>;
  },
}));
vi.mock('../layouts/AdminLayout', () => ({ default: () => <div>Admin Layout</div> }));
vi.mock('../layouts/ManagerLayout', () => ({ default: () => <div>Manager Layout</div> }));
vi.mock('../layouts/ClientLayout', () => ({ default: () => <div>Client Layout</div> }));

const mockUseAuth = vi.fn();
vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

const renderAt = (path) =>
  render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);

test('redirige vers /login si non authentifié', () => {
  mockUseAuth.mockReturnValue({ isAuthenticated: false, isInitializing: false, user: null });
  renderAt('/dashboard');
  expect(screen.getByText('Page Login')).toBeInTheDocument();
});

test('redirige ADMIN vers /admin', () => {
  mockUseAuth.mockReturnValue({ isAuthenticated: true, isInitializing: false, user: { role: 'ADMIN' } });
  renderAt('/dashboard');
  expect(screen.getByText('Admin Layout')).toBeInTheDocument();
});

test('redirige GESTIONNAIRE vers /manager', () => {
  mockUseAuth.mockReturnValue({ isAuthenticated: true, isInitializing: false, user: { role: 'GESTIONNAIRE' } });
  renderAt('/dashboard');
  expect(screen.getByText('Manager Layout')).toBeInTheDocument();
});

test('redirige UTILISATEUR vers /client', () => {
  mockUseAuth.mockReturnValue({ isAuthenticated: true, isInitializing: false, user: { role: 'UTILISATEUR' } });
  renderAt('/dashboard');
  expect(screen.getByText('Client Layout')).toBeInTheDocument();
});

test('un UTILISATEUR ne peut pas accéder à /admin', () => {
  mockUseAuth.mockReturnValue({ isAuthenticated: true, isInitializing: false, user: { role: 'UTILISATEUR' } });
  renderAt('/admin');
  expect(screen.queryByText('Admin Layout')).not.toBeInTheDocument();
});

test('un GESTIONNAIRE ne peut pas accéder à /admin', () => {
  mockUseAuth.mockReturnValue({ isAuthenticated: true, isInitializing: false, user: { role: 'GESTIONNAIRE' } });
  renderAt('/admin');
  expect(screen.queryByText('Admin Layout')).not.toBeInTheDocument();
});
