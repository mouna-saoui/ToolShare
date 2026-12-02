import { LogOut, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Top navigation header for authenticated workspace pages.
 */
function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-950 text-white">
            <Wrench className="h-5 w-5 text-orange-400" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight text-blue-950">
            Tool<span className="text-orange-500">Share.</span>
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <div className="text-right text-sm">
              <p className="font-semibold text-slate-900">{user.nom}</p>
              <p className="text-xs text-slate-500">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
