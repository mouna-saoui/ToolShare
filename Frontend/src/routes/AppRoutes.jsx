import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import ClientLayout from '../layouts/ClientLayout';
import ManagerLayout from '../layouts/ManagerLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import MagasinsPage from '../pages/admin/MagasinsPage';
import Login from '../pages/auth/Login';
import ClientDashboard from '../pages/client/ClientDashboard';
import ClientMagasinsPage from '../pages/client/MagasinsPage';
import ReservationsPage from '../pages/client/ReservationsPage';
import Dashboard from '../pages/dashboard/Dashboard';
import EmpruntsPage from '../pages/manager/EmpruntsPage';
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import ManagerReservationsPage from '../pages/manager/ReservationsPage';
import RetardsPage from '../pages/manager/RetardsPage';

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return null;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function RoleRoute({ role, children }) {
  const { user, isInitializing } = useAuth();
  if (isInitializing) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <RoleRoute role="ADMIN">
            <AdminLayout />
          </RoleRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="magasins" element={<MagasinsPage />} />
      </Route>

      {/* Manager */}
      <Route
        path="/manager"
        element={
          <RoleRoute role="GESTIONNAIRE">
            <ManagerLayout />
          </RoleRoute>
        }
      >
        <Route index element={<ManagerDashboard />} />
        <Route path="reservations" element={<ManagerReservationsPage />} />
        <Route path="emprunts" element={<EmpruntsPage />} />
        <Route path="retards" element={<RetardsPage />} />
      </Route>

      {/* Client */}
      <Route
        path="/client"
        element={
          <RoleRoute role="UTILISATEUR">
            <ClientLayout />
          </RoleRoute>
        }
      >
        <Route index element={<ClientDashboard />} />
        <Route path="magasins" element={<ClientMagasinsPage />} />
        <Route path="reservations" element={<ReservationsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
