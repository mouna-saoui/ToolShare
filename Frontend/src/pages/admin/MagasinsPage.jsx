import { Pencil, Plus, PowerOff, X } from 'lucide-react';
import { useEffect, useReducer, useState } from 'react';
import {
  createMagasin,
  deactivateMagasin,
  fetchMagasins,
  updateMagasin,
} from '../../api/magasinApi';

const EMPTY_FORM = { nom: '', adresse: '' };

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function MagasinForm({ initial = EMPTY_FORM, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.nom.trim()) e.nom = 'Le nom est obligatoire.';
    if (!form.adresse.trim()) e.adresse = "L'adresse est obligatoire.";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
        <input
          value={form.nom}
          onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          placeholder="Nom du magasin"
        />
        {errors.nom && <p className="mt-1 text-xs text-red-600">{errors.nom}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Adresse</label>
        <input
          value={form.adresse}
          onChange={(e) => setForm((f) => ({ ...f, adresse: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          placeholder="Adresse complète"
        />
        {errors.adresse && <p className="mt-1 text-xs text-red-600">{errors.adresse}</p>}
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60 transition"
        >
          {submitting ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET': return { ...state, magasins: action.payload, loading: false };
    case 'ERROR': return { ...state, error: action.payload, loading: false };
    case 'ADD': return { ...state, magasins: [...state.magasins, action.payload] };
    case 'UPDATE': return {
      ...state,
      magasins: state.magasins.map((m) => m._id === action.payload._id ? action.payload : m),
    };
    default: return state;
  }
}

function MagasinsPage() {
  const [state, dispatch] = useReducer(reducer, { magasins: [], loading: true, error: '' });
  const [modal, setModal] = useState(null); // null | { type: 'create' | 'edit', magasin? }
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.title = 'Admin — Magasins | ToolShare';
    fetchMagasins()
      .then((data) => dispatch({ type: 'SET', payload: data }))
      .catch(() => dispatch({ type: 'ERROR', payload: 'Impossible de charger les magasins.' }));
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleCreate = async (form) => {
    setSubmitting(true);
    try {
      const magasin = await createMagasin(form);
      dispatch({ type: 'ADD', payload: magasin });
      setModal(null);
      showToast('Magasin créé avec succès.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la création.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (form) => {
    setSubmitting(true);
    try {
      const magasin = await updateMagasin(modal.magasin._id, form);
      dispatch({ type: 'UPDATE', payload: magasin });
      setModal(null);
      showToast('Magasin modifié avec succès.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la modification.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (magasin) => {
    if (!window.confirm(`Désactiver "${magasin.nom}" ?`)) return;
    try {
      const updated = await deactivateMagasin(magasin._id);
      dispatch({ type: 'UPDATE', payload: updated });
      showToast('Magasin désactivé.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la désactivation.');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">
            Administration
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Magasins</h1>
        </div>
        <button
          type="button"
          onClick={() => setModal({ type: 'create' })}
          className="flex items-center gap-2 rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 transition"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nouveau magasin
        </button>
      </div>

      {toast && (
        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          {toast}
        </div>
      )}

      {state.error && (
        <p className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      {state.loading ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : state.magasins.length === 0 ? (
        <p className="text-sm text-slate-500">Aucun magasin enregistré.</p>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Nom</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Adresse</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Statut</th>
                <th className="px-6 py-3 text-right font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.magasins.map((m) => (
                <tr key={m._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-medium text-slate-900">{m.nom}</td>
                  <td className="px-6 py-4 text-slate-600">{m.adresse}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        m.actif ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {m.actif ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setModal({ type: 'edit', magasin: m })}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-700 transition"
                        title="Modifier"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {m.actif && (
                        <button
                          type="button"
                          onClick={() => handleDeactivate(m)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                          title="Désactiver"
                        >
                          <PowerOff className="h-4 w-4" aria-hidden="true" />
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
        <Modal title="Nouveau magasin" onClose={() => setModal(null)}>
          <MagasinForm
            onSubmit={handleCreate}
            onCancel={() => setModal(null)}
            submitting={submitting}
          />
        </Modal>
      )}

      {modal?.type === 'edit' && (
        <Modal title="Modifier le magasin" onClose={() => setModal(null)}>
          <MagasinForm
            initial={{ nom: modal.magasin.nom, adresse: modal.magasin.adresse }}
            onSubmit={handleUpdate}
            onCancel={() => setModal(null)}
            submitting={submitting}
          />
        </Modal>
      )}
    </div>
  );
}

export default MagasinsPage;
