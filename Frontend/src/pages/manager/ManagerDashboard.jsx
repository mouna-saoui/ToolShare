import { AlertTriangle, ArrowLeftRight, PackageCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchMouvements, fetchRetards } from '../../api/empruntApi';
import { fetchReservations } from '../../api/reservationApi';
import { useAuth } from '../../context/AuthContext';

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

function ManagerDashboard() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [retards, setRetards] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Gestionnaire — Tableau de bord | ToolShare';
    Promise.all([fetchReservations(), fetchRetards(), fetchMouvements()])
      .then(([r, ret, m]) => { setReservations(r); setRetards(ret); setMouvements(m); })
      .finally(() => setLoading(false));
  }, []);

  const confirmees = reservations.filter((r) => r.statut === 'CONFIRMEE').length;
  const enCours = reservations.filter((r) => r.statut === 'EN_COURS').length;

  return (
    <div className="p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Gestionnaire</p>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Tableau de bord</h1>
      <p className="text-sm text-slate-500 mb-8">Magasin : {user?.magasin ?? 'N/A'}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard icon={PackageCheck} label="Réservations confirmées" value={loading ? '…' : confirmees} color="bg-blue-100 text-blue-700" />
        <StatCard icon={ArrowLeftRight} label="Emprunts en cours" value={loading ? '…' : enCours} color="bg-orange-100 text-orange-700" />
        <StatCard icon={AlertTriangle} label="Retards" value={loading ? '…' : retards.length} color={retards.length > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 mb-4">Derniers mouvements</h2>
        {loading ? (
          <p className="text-sm text-slate-500">Chargement…</p>
        ) : mouvements.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun mouvement enregistré.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {mouvements.slice(0, 5).map((m) => (
              <li key={m._id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold mr-2 ${m.type === 'SORTIE' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                    {m.type}
                  </span>
                  <span className="text-slate-700">{m.materiel?.nom ?? '—'}</span>
                </div>
                <span className="text-slate-400 text-xs">{new Date(m.date ?? m.createdAt).toLocaleDateString('fr-FR')}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ManagerDashboard;
