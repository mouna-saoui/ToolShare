import { Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchMagasins } from '../../api/magasinApi';
import {
  cancelReservation,
  checkDisponibilite,
  createReservation,
  fetchReservations,
} from '../../api/reservationApi';
import apiClient from '../../api/client';

const STATUS_COLORS = {
  CONFIRMEE: 'bg-blue-100 text-blue-700',
  EN_COURS: 'bg-orange-100 text-orange-700',
  TERMINEE: 'bg-green-100 text-green-700',
  ANNULEE: 'bg-slate-100 text-slate-500',
};

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

const EMPTY_FORM = { magasin: '', materiel: '', dateDebut: '', dureeHeures: '' };

function ReservationForm({ onSuccess, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [magasins, setMagasins] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [dispo, setDispo] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    fetchMagasins().then((list) => setMagasins(list.filter((m) => m.actif)));
  }, []);

  useEffect(() => {
    if (!form.magasin) { setMateriels([]); return; }
    apiClient.get('/magasins/' + form.magasin).then(({ data }) => {
      // backend doesn't return materiels in magasin detail, fetch all materiels for this magasin
      // We use a workaround: fetch reservations to get materiel ids, but there's no /materiels endpoint
      // So we show the magasin id and let user input materiel id manually — or fetch from a known endpoint
      setMateriels([]);
    });
    // Reset materiel when magasin changes
    setForm((f) => ({ ...f, materiel: '' }));
    setDispo(null);
  }, [form.magasin]);

  const checkAvailability = async () => {
    if (!form.magasin || !form.materiel || !form.dateDebut || !form.dureeHeures) return;
    try {
      const result = await checkDisponibilite({
        magasin: form.magasin,
        materiel: form.materiel,
        dateDebut: new Date(form.dateDebut).toISOString(),
        dureeHeures: Number(form.dureeHeures),
      });
      setDispo(result);
    } catch {
      setDispo(null);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.magasin) e.magasin = 'Sélectionnez un magasin.';
    if (!form.materiel.trim()) e.materiel = "L'identifiant du matériel est obligatoire.";
    if (!form.dateDebut) e.dateDebut = 'La date de début est obligatoire.';
    else if (new Date(form.dateDebut) <= new Date()) e.dateDebut = 'La date doit être dans le futur.';
    if (!form.dureeHeures || Number(form.dureeHeures) <= 0) e.dureeHeures = 'La durée doit être positive.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setSubmitting(true);
    try {
      const reservation = await createReservation({
        magasin: form.magasin,
        materiel: form.materiel,
        dateDebut: new Date(form.dateDebut).toISOString(),
        dureeHeures: Number(form.dureeHeures),
      });
      onSuccess(reservation);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Erreur lors de la création.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {serverError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Magasin</label>
        <select
          value={form.magasin}
          onChange={(e) => setForm((f) => ({ ...f, magasin: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        >
          <option value="">— Sélectionner —</option>
          {magasins.map((m) => <option key={m._id} value={m._id}>{m.nom}</option>)}
        </select>
        {errors.magasin && <p className="mt-1 text-xs text-red-600">{errors.magasin}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">ID du matériel</label>
        <input
          value={form.materiel}
          onChange={(e) => { setForm((f) => ({ ...f, materiel: e.target.value })); setDispo(null); }}
          placeholder="Identifiant MongoDB du matériel"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />
        {errors.materiel && <p className="mt-1 text-xs text-red-600">{errors.materiel}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Date de début</label>
        <input
          type="datetime-local"
          value={form.dateDebut}
          onChange={(e) => { setForm((f) => ({ ...f, dateDebut: e.target.value })); setDispo(null); }}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />
        {errors.dateDebut && <p className="mt-1 text-xs text-red-600">{errors.dateDebut}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Durée (heures)</label>
        <input
          type="number"
          min="1"
          value={form.dureeHeures}
          onChange={(e) => { setForm((f) => ({ ...f, dureeHeures: e.target.value })); setDispo(null); }}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />
        {errors.dureeHeures && <p className="mt-1 text-xs text-red-600">{errors.dureeHeures}</p>}
      </div>

      <button
        type="button"
        onClick={checkAvailability}
        className="w-full rounded-lg border border-blue-300 px-4 py-2 text-sm text-blue-700 hover:bg-blue-50 transition"
      >
        Vérifier la disponibilité
      </button>

      {dispo && (
        <p className={`rounded-lg px-3 py-2 text-sm font-medium ${dispo.disponible ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {dispo.raison}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition">
          Annuler
        </button>
        <button
          type="submit"
          disabled={submitting || dispo?.disponible === false}
          className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60 transition"
        >
          {submitting ? 'Réservation…' : 'Confirmer'}
        </button>
      </div>
    </form>
  );
}

function ReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState('');
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    document.title = 'Mes réservations | ToolShare';
    fetchReservations().then(setReservations).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const handleCancel = async (r) => {
    if (!window.confirm('Annuler cette réservation ?')) return;
    setCancelling(r._id);
    try {
      const updated = await cancelReservation(r._id);
      setReservations((prev) => prev.map((x) => x._id === r._id ? updated : x));
      showToast('Réservation annulée.');
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors de l'annulation.");
    } finally {
      setCancelling(null);
    }
  };

  const handleCreated = (reservation) => {
    setReservations((prev) => [reservation, ...prev]);
    setShowModal(false);
    showToast('Réservation confirmée !');
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Espace client</p>
          <h1 className="text-2xl font-bold text-slate-900">Mes réservations</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 transition"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nouvelle réservation
        </button>
      </div>

      {toast && (
        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{toast}</div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : reservations.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-700">Aucune réservation</p>
          <p className="text-sm text-slate-500 mt-1">Cliquez sur « Nouvelle réservation » pour commencer.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Matériel</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Début</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Fin</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Durée</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Statut</th>
                <th className="px-6 py-3 text-right font-semibold text-slate-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-medium text-slate-900">{r.materiel?.nom ?? '—'}</td>
                  <td className="px-6 py-4 text-slate-600">{new Date(r.dateDebut).toLocaleString('fr-FR')}</td>
                  <td className="px-6 py-4 text-slate-600">{new Date(r.dateFin).toLocaleString('fr-FR')}</td>
                  <td className="px-6 py-4 text-slate-600">{r.dureeHeures}h</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[r.statut]}`}>
                      {r.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {r.statut === 'CONFIRMEE' && new Date(r.dateDebut) > new Date() && (
                      <button
                        type="button"
                        disabled={cancelling === r._id}
                        onClick={() => handleCancel(r)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60 transition"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Annuler
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title="Nouvelle réservation" onClose={() => setShowModal(false)}>
          <ReservationForm onSuccess={handleCreated} onCancel={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  );
}

export default ReservationsPage;
