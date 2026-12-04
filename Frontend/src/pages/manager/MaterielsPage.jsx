import { Pencil, Plus, PowerOff, ToggleLeft, ToggleRight } from 'lucide-react';
import { useEffect, useReducer, useState } from 'react';
import { createMateriel, deactivateMateriel, fetchMateriels, updateMateriel } from '../../api/materielApi';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';

function MaterielForm({ initial, magasinId, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(initial || { reference: '', nom: '', description: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.reference.trim()) e.reference = 'La référence est obligatoire.';
    if (!form.nom.trim()) e.nom = 'Le nom est obligatoire.';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    onSubmit({ ...form, magasin: magasinId });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Référence</label>
        <input value={form.reference} onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
          disabled={!!initial}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-50" placeholder="ex: PERC-003" />
        {errors.reference && <p className="mt-1 text-xs text-red-600">{errors.reference}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
        <input value={form.nom} onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" placeholder="Nom du matériel" />
        {errors.nom && <p className="mt-1 text-xs text-red-600">{errors.nom}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" placeholder="Description (optionnel)" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition">Annuler</button>
        <button type="submit" disabled={submitting} className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60 transition">
          {submitting ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET': return { ...state, materiels: action.payload, loading: false };
    case 'ADD': return { ...state, materiels: [...state.materiels, action.payload] };
    case 'UPDATE': return { ...state, materiels: state.materiels.map((m) => m._id === action.payload._id ? action.payload : m) };
    default: return state;
  }
}

function ManagerMaterielsPage() {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(reducer, { materiels: [], loading: true });
  const [modal, setModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.title = 'Gestionnaire — Matériels | ToolShare';
    fetchMateriels().then((d) => dispatch({ type: 'SET', payload: d }));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleCreate = async (form) => {
    setSubmitting(true);
    try {
      const m = await createMateriel(form);
      dispatch({ type: 'ADD', payload: m });
      setModal(null);
      showToast('Matériel créé.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
    finally { setSubmitting(false); }
  };

  const handleUpdate = async (form) => {
    setSubmitting(true);
    try {
      const m = await updateMateriel(modal.materiel._id, { nom: form.nom, description: form.description });
      dispatch({ type: 'UPDATE', payload: m });
      setModal(null);
      showToast('Matériel modifié.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
    finally { setSubmitting(false); }
  };

  const toggleDispo = async (m) => {
    try {
      const updated = await updateMateriel(m._id, { disponible: !m.disponible });
      dispatch({ type: 'UPDATE', payload: updated });
      showToast(updated.disponible ? 'Matériel marqué disponible.' : 'Matériel marqué indisponible.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
  };

  const handleDeactivate = async (m) => {
    if (!window.confirm(`Désactiver "${m.nom}" ?`)) return;
    try {
      const updated = await deactivateMateriel(m._id);
      dispatch({ type: 'UPDATE', payload: updated });
      showToast('Matériel désactivé.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Gestionnaire</p>
          <h1 className="text-2xl font-bold text-slate-900">Matériels de mon magasin</h1>
        </div>
        <button type="button" onClick={() => setModal({ type: 'create' })}
          className="flex items-center gap-2 rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 transition">
          <Plus className="h-4 w-4" /> Nouveau matériel
        </button>
      </div>

      {toast && <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{toast}</div>}

      {state.loading ? <p className="text-sm text-slate-500">Chargement…</p> : state.materiels.length === 0 ? <p className="text-sm text-slate-500">Aucun matériel.</p> : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Référence</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Nom</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Disponible</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Statut</th>
                <th className="px-6 py-3 text-right font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.materiels.map((m) => (
                <tr key={m._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">{m.reference}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{m.nom}</td>
                  <td className="px-6 py-4">
                    <button type="button" onClick={() => toggleDispo(m)} title="Changer disponibilité"
                      className={`flex items-center gap-1.5 text-xs font-semibold rounded-full px-2.5 py-0.5 transition ${m.disponible ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'}`}>
                      {m.disponible ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                      {m.disponible ? 'Oui' : 'Non'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.actif ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                      {m.actif ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => setModal({ type: 'edit', materiel: m })}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-700 transition">
                        <Pencil className="h-4 w-4" />
                      </button>
                      {m.actif && (
                        <button type="button" onClick={() => handleDeactivate(m)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition">
                          <PowerOff className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.type === 'create' && (
        <Modal title="Nouveau matériel" onClose={() => setModal(null)}>
          <MaterielForm magasinId={user?.magasin} onSubmit={handleCreate} onCancel={() => setModal(null)} submitting={submitting} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Modifier le matériel" onClose={() => setModal(null)}>
          <MaterielForm
            initial={{ reference: modal.materiel.reference, nom: modal.materiel.nom, description: modal.materiel.description }}
            magasinId={user?.magasin} onSubmit={handleUpdate} onCancel={() => setModal(null)} submitting={submitting}
          />
        </Modal>
      )}
    </div>
  );
}

export default ManagerMaterielsPage;
