import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import ClientLayout from '../layouts/ClientLayout';
import ManagerLayout from '../layouts/ManagerLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminMaterielsPage from '../pages/admin/MaterielsPage';
import MagasinsPage from '../pages/admin/MagasinsPage';
import UtilisateursPage from '../pages/admin/UtilisateursPage';
import Login from '../pages/auth/Login';
import ClientDashboard from '../pages/client/ClientDashboard';
import ClientMagasinsPage from '../pages/client/MagasinsPage';
import ClientReservationsPage from '../pages/client/ReservationsPage';
import Dashboard from '../pages/dashboard/Dashboard';
import EmpruntsPage from '../pages/manager/EmpruntsPage';
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import ManagerMaterielsPage from '../pages/manager/MaterielsPage';
import ManagerReservationsPage from '../pages/manager/ReservationsPage';
import RetardsPage from '../pages/manager/RetardsPage';
import ProfilePage from '../pages/shared/ProfilePage';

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
      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

      <Route path="/admin" element={<RoleRoute role="ADMIN"><AdminLayout /></RoleRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="magasins" element={<MagasinsPage />} />
        <Route path="materiels" element={<AdminMaterielsPage />} />
        <Route path="utilisateurs" element={<UtilisateursPage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route path="/manager" element={<RoleRoute role="GESTIONNAIRE"><ManagerLayout /></RoleRoute>}>
        <Route index element={<ManagerDashboard />} />
        <Route path="materiels" element={<ManagerMaterielsPage />} />
        <Route path="reservations" element={<ManagerReservationsPage />} />
        <Route path="emprunts" element={<EmpruntsPage />} />
        <Route path="retards" element={<RetardsPage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route path="/client" element={<RoleRoute role="UTILISATEUR"><ClientLayout /></RoleRoute>}>
        <Route index element={<ClientDashboard />} />
        <Route path="magasins" element={<ClientMagasinsPage />} />
        <Route path="reservations" element={<ClientReservationsPage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
