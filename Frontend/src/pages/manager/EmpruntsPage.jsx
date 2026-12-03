import { RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchMouvements, recordRetour } from '../../api/empruntApi';
import { fetchReservations } from '../../api/reservationApi';

function EmpruntsPage() {
  const [enCours, setEnCours] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [toast, setToast] = useState('');

  const load = () =>
    Promise.all([fetchReservations({ statut: 'EN_COURS' }), fetchMouvements()])
      .then(([r, m]) => { setEnCours(r); setMouvements(m); })
      .finally(() => setLoading(false));

  useEffect(() => {
    document.title = 'Gestionnaire — Emprunts | ToolShare';
    load();
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleRetour = async (reservation, etatRetour) => {
    // We need the emprunt id — fetch from mouvements is not enough.
    // The API requires empruntId for retour. We store it on the reservation object if available.
    const empruntId = reservation.emprunt?._id ?? reservation.empruntId;
    if (!empruntId) {
      showToast("Identifiant d'emprunt introuvable. Rechargez la page.");
      return;
    }
    setProcessing(reservation._id);
    try {
      await recordRetour(empruntId, etatRetour);
      setEnCours((prev) => prev.filter((r) => r._id !== reservation._id));
      await fetchMouvements().then(setMouvements);
      showToast('Retour enregistré.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors du retour.');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="p-8 space-y-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Gestionnaire</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-8">Emprunts en cours</h1>

        {toast && (
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{toast}</div>
        )}

        {loading ? (
          <p className="text-sm text-slate-500">Chargement…</p>
        ) : enCours.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun emprunt en cours.</p>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600">Matériel</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600">Début</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600">Fin prévue</th>
                  <th className="px-6 py-3 text-right font-semibold text-slate-600">Retour</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enCours.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-medium text-slate-900">{r.materiel?.nom ?? r.materiel}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(r.dateDebut).toLocaleString('fr-FR')}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(r.dateFin).toLocaleString('fr-FR')}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={processing === r._id}
                          onClick={() => handleRetour(r, 'BON')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60 transition"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Bon état
                        </button>
                        <button
                          type="button"
                          disabled={processing === r._id}
                          onClick={() => handleRetour(r, 'ENDOMMAGE')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Endommagé
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Mouvements du magasin</h2>
        {mouvements.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun mouvement.</p>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600">Type</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600">Matériel</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600">Description</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mouvements.map((m) => (
                  <tr key={m._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.type === 'SORTIE' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                        {m.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">{m.materiel?.nom ?? '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{m.description}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(m.date ?? m.createdAt).toLocaleString('fr-FR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmpruntsPage;
