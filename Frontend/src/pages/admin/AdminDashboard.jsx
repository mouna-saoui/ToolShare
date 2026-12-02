import { Store, Users, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchMagasins } from '../../api/magasinApi';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-4">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value ?? '—'}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [magasins, setMagasins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin — Tableau de bord | ToolShare';
    fetchMagasins()
      .then(setMagasins)
      .catch(() => setError('Impossible de charger les données.'))
      .finally(() => setLoading(false));
  }, []);

  const actifs = magasins.filter((m) => m.actif).length;

  return (
    <div className="p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">
        Administration
      </p>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Tableau de bord</h1>

      {error && (
        <p className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard
          icon={Store}
          label="Magasins au total"
          value={loading ? '…' : magasins.length}
          color="bg-blue-100 text-blue-700"
        />
        <StatCard
          icon={Store}
          label="Magasins actifs"
          value={loading ? '…' : actifs}
          color="bg-green-100 text-green-700"
        />
        <StatCard
          icon={Users}
          label="Gestion utilisateurs"
          value="N/A"
          color="bg-slate-100 text-slate-500"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Wrench className="h-4 w-4 text-orange-500" aria-hidden="true" />
          <h2 className="font-semibold text-slate-800">Aperçu des magasins</h2>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Chargement…</p>
        ) : magasins.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun magasin enregistré.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {magasins.slice(0, 5).map((m) => (
              <li key={m._id} className="flex items-center justify-between py-3 text-sm">
                <span className="font-medium text-slate-800">{m.nom}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    m.actif
                      ? 'bg-green-100 text-green-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {m.actif ? 'Actif' : 'Inactif'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
