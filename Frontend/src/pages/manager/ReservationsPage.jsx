import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { recordSortie } from '../../api/empruntApi';
import { fetchReservations } from '../../api/reservationApi';

const STATUS_COLORS = {
  CONFIRMEE: 'bg-blue-100 text-blue-700',
  EN_COURS: 'bg-orange-100 text-orange-700',
  TERMINEE: 'bg-green-100 text-green-700',
  ANNULEE: 'bg-slate-100 text-slate-500',
};

function ReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    document.title = 'Gestionnaire — Réservations | ToolShare';
    fetchReservations()
      .then(setReservations)
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleSortie = async (reservation) => {
    setProcessing(reservation._id);
    try {
      await recordSortie(reservation._id);
      setReservations((prev) =>
        prev.map((r) => r._id === reservation._id ? { ...r, statut: 'EN_COURS' } : r)
      );
      showToast('Sortie enregistrée.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la sortie.');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Gestionnaire</p>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Réservations</h1>

      {toast && (
        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{toast}</div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : reservations.length === 0 ? (
        <p className="text-sm text-slate-500">Aucune réservation.</p>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Matériel</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Début</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Fin</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Statut</th>
                <th className="px-6 py-3 text-right font-semibold text-slate-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-medium text-slate-900">{r.materiel?.nom ?? r.materiel}</td>
                  <td className="px-6 py-4 text-slate-600">{new Date(r.dateDebut).toLocaleString('fr-FR')}</td>
                  <td className="px-6 py-4 text-slate-600">{new Date(r.dateFin).toLocaleString('fr-FR')}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[r.statut]}`}>
                      {r.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {r.statut === 'CONFIRMEE' && (
                      <button
                        type="button"
                        disabled={processing === r._id}
                        onClick={() => handleSortie(r)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-60 transition"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        Enregistrer sortie
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ReservationsPage;
