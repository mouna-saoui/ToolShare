import { AlertTriangle, ArrowLeftRight, LayoutDashboard, LogOut, PackageCheck, Wrench } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/manager', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/manager/reservations', label: 'Réservations', icon: PackageCheck },
  { to: '/manager/emprunts', label: 'Emprunts & Retours', icon: ArrowLeftRight },
  { to: '/manager/retards', label: 'Retards', icon: AlertTriangle },
];

function ManagerLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-60 shrink-0 bg-blue-950 text-white flex flex-col">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-white/10">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
            <Wrench className="h-4 w-4 text-orange-400" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold">
            Tool<span className="text-orange-400">Share.</span>
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-orange-500 text-white'
                    : 'text-blue-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="text-xs text-blue-300 mb-3">
            <p className="font-semibold text-white truncate">{user?.nom}</p>
            <p className="truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-blue-200 hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default ManagerLayout;
