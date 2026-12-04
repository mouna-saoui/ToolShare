import { Pencil, Plus, PowerOff } from 'lucide-react';
import { useEffect, useReducer, useState } from 'react';
import { fetchMagasins } from '../../api/magasinApi';
import { createMateriel, deactivateMateriel, fetchMateriels, updateMateriel } from '../../api/materielApi';
import Modal from '../../components/ui/Modal';

function MaterielForm({ initial, magasins, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(initial || { reference: '', nom: '', description: '', magasin: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.reference.trim()) e.reference = 'La référence est obligatoire.';
    if (!form.nom.trim()) e.nom = 'Le nom est obligatoire.';
    if (!form.magasin) e.magasin = 'Le magasin est obligatoire.';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    onSubmit(form);
  };

  const field = (label, key, props = {}) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        value={form[key]}
        onChange={(ev) => setForm((f) => ({ ...f, [key]: ev.target.value }))}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        {...props}
      />
      {errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {field('Référence', 'reference', { placeholder: 'ex: PERC-002', disabled: !!initial })}
      {field('Nom', 'nom', { placeholder: 'Nom du matériel' })}
      {field('Description', 'description', { placeholder: 'Description (optionnel)' })}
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
    case 'ERROR': return { ...state, error: action.payload, loading: false };
    case 'ADD': return { ...state, materiels: [...state.materiels, action.payload] };
    case 'UPDATE': return { ...state, materiels: state.materiels.map((m) => m._id === action.payload._id ? action.payload : m) };
    default: return state;
  }
}

function AdminMaterielsPage() {
  const [state, dispatch] = useReducer(reducer, { materiels: [], loading: true, error: '' });
  const [magasins, setMagasins] = useState([]);
  const [modal, setModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [filterMagasin, setFilterMagasin] = useState('');

  useEffect(() => {
    document.title = 'Admin — Matériels | ToolShare';
    fetchMagasins().then(setMagasins);
    fetchMateriels().then((d) => dispatch({ type: 'SET', payload: d }))
      .catch(() => dispatch({ type: 'ERROR', payload: 'Impossible de charger les matériels.' }));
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

  const handleDeactivate = async (m) => {
    if (!window.confirm(`Désactiver "${m.nom}" ?`)) return;
    try {
      const updated = await deactivateMateriel(m._id);
      dispatch({ type: 'UPDATE', payload: updated });
      showToast('Matériel désactivé.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
  };

  const filtered = filterMagasin ? state.materiels.filter((m) => m.magasin?._id === filterMagasin || m.magasin === filterMagasin) : state.materiels;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Administration</p>
          <h1 className="text-2xl font-bold text-slate-900">Matériels</h1>
        </div>
        <button type="button" onClick={() => setModal({ type: 'create' })}
          className="flex items-center gap-2 rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 transition">
          <Plus className="h-4 w-4" /> Nouveau matériel
        </button>
      </div>

      <select value={filterMagasin} onChange={(e) => setFilterMagasin(e.target.value)}
        className="mb-6 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none">
        <option value="">Tous les magasins</option>
        {magasins.map((m) => <option key={m._id} value={m._id}>{m.nom}</option>)}
      </select>

      {toast && <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{toast}</div>}
      {state.error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}

      {state.loading ? <p className="text-sm text-slate-500">Chargement…</p> : filtered.length === 0 ? <p className="text-sm text-slate-500">Aucun matériel.</p> : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Référence</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Nom</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Magasin</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Disponible</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Statut</th>
                <th className="px-6 py-3 text-right font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">{m.reference}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{m.nom}</td>
                  <td className="px-6 py-4 text-slate-600">{m.magasin?.nom ?? '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.disponible ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {m.disponible ? 'Oui' : 'Non'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.actif ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                      {m.actif ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => setModal({ type: 'edit', materiel: m })}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-700 transition" title="Modifier">
                        <Pencil className="h-4 w-4" />
                      </button>
                      {m.actif && (
                        <button type="button" onClick={() => handleDeactivate(m)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition" title="Désactiver">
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
          <MaterielForm magasins={magasins} onSubmit={handleCreate} onCancel={() => setModal(null)} submitting={submitting} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Modifier le matériel" onClose={() => setModal(null)}>
          <MaterielForm
            initial={{ reference: modal.materiel.reference, nom: modal.materiel.nom, description: modal.materiel.description, magasin: modal.materiel.magasin?._id ?? modal.materiel.magasin }}
            magasins={magasins} onSubmit={handleUpdate} onCancel={() => setModal(null)} submitting={submitting}
          />
        </Modal>
      )}
    </div>
  );
}

export default AdminMaterielsPage;
