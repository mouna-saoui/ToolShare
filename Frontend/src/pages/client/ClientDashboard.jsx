import { CalendarDays, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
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

const STATUS_COLORS = {
  CONFIRMEE: 'bg-blue-100 text-blue-700',
  EN_COURS: 'bg-orange-100 text-orange-700',
  TERMINEE: 'bg-green-100 text-green-700',
  ANNULEE: 'bg-slate-100 text-slate-500',
};

function ClientDashboard() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Mon espace | ToolShare';
    fetchReservations().then(setReservations).finally(() => setLoading(false));
  }, []);

  const confirmees = reservations.filter((r) => r.statut === 'CONFIRMEE').length;
  const enCours = reservations.filter((r) => r.statut === 'EN_COURS').length;
  const terminees = reservations.filter((r) => r.statut === 'TERMINEE').length;

  const upcoming = reservations
    .filter((r) => r.statut === 'CONFIRMEE')
    .sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut))
    .slice(0, 5);

  return (
    <div className="p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Espace client</p>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Bonjour, {user?.nom} 👋</h1>
      <p className="text-sm text-slate-500 mb-8">{user?.email}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard icon={CalendarDays} label="Réservations confirmées" value={loading ? '…' : confirmees} color="bg-blue-100 text-blue-700" />
        <StatCard icon={Clock} label="Emprunts en cours" value={loading ? '…' : enCours} color="bg-orange-100 text-orange-700" />
        <StatCard icon={CheckCircle} label="Emprunts terminés" value={loading ? '…' : terminees} color="bg-green-100 text-green-700" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 mb-4">Prochaines réservations</h2>
        {loading ? (
          <p className="text-sm text-slate-500">Chargement…</p>
        ) : upcoming.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune réservation à venir.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {upcoming.map((r) => (
              <li key={r._id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{r.materiel?.nom ?? '—'}</p>
                  <p className="text-xs text-slate-500">{new Date(r.dateDebut).toLocaleString('fr-FR')} → {new Date(r.dateFin).toLocaleString('fr-FR')}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[r.statut]}`}>
                  {r.statut}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ClientDashboard;
