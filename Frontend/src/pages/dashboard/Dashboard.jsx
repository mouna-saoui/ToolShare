import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import Header from '../../components/Header';
import { useAuth } from '../../context/AuthContext';

function Dashboard() {
  const { user } = useAuth();

  if (user?.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user?.role === 'GESTIONNAIRE') return <Navigate to="/manager" replace />;
  if (user?.role === 'UTILISATEUR') return <Navigate to="/client" replace />;

  useEffect(() => {
    document.title = 'Tableau de bord | ToolShare';
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-2">
            Session active
          </p>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Bienvenue, {user?.nom}
          </h1>
          <p className="text-slate-600">
            Vous êtes connecté en tant que{' '}
            <span className="font-semibold text-blue-950">{user?.role}</span> (
            {user?.email}).
          </p>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
