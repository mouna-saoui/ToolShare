import { Pencil, Plus, UserCheck, UserX } from 'lucide-react';
import { useEffect, useReducer, useState } from 'react';
import { fetchMagasins } from '../../api/magasinApi';
import { createUtilisateur, fetchUtilisateurs, updateUtilisateur } from '../../api/utilisateurApi';
import Modal from '../../components/ui/Modal';

const ROLES = ['ADMIN', 'GESTIONNAIRE', 'UTILISATEUR'];
const ROLE_COLORS = { ADMIN: 'bg-purple-100 text-purple-700', GESTIONNAIRE: 'bg-blue-100 text-blue-700', UTILISATEUR: 'bg-slate-100 text-slate-600' };

function UserForm({ initial, magasins, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(initial || { nom: '', email: '', motDePasse: '', role: 'UTILISATEUR', magasin: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.nom.trim()) e.nom = 'Le nom est obligatoire.';
    if (!form.email.trim()) e.email = "L'email est obligatoire.";
    if (!initial && form.motDePasse.length < 8) e.motDePasse = '8 caractères minimum.';
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    const body = { nom: form.nom, email: form.email, role: form.role, magasin: form.magasin || null };
    if (!initial) body.motDePasse = form.motDePasse;
    onSubmit(body);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
        <input value={form.nom} onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" placeholder="Nom complet" />
        {errors.nom && <p className="mt-1 text-xs text-red-600">{errors.nom}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
        <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" placeholder="email@exemple.com" />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
      </div>
      {!initial && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
          <input type="password" value={form.motDePasse} onChange={(e) => setForm((f) => ({ ...f, motDePasse: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" placeholder="8 caractères minimum" />
          {errors.motDePasse && <p className="mt-1 text-xs text-red-600">{errors.motDePasse}</p>}
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Rôle</label>
        <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none">
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      {(form.role === 'GESTIONNAIRE') && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Magasin assigné</label>
          <select value={form.magasin || ''} onChange={(e) => setForm((f) => ({ ...f, magasin: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none">
            <option value="">— Aucun —</option>
            {magasins.map((m) => <option key={m._id} value={m._id}>{m.nom}</option>)}
          </select>
        </div>
      )}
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
    case 'SET': return { ...state, utilisateurs: action.payload, loading: false };
    case 'ERROR': return { ...state, error: action.payload, loading: false };
    case 'ADD': return { ...state, utilisateurs: [...state.utilisateurs, action.payload] };
    case 'UPDATE': return { ...state, utilisateurs: state.utilisateurs.map((u) => u._id === action.payload._id ? action.payload : u) };
    default: return state;
  }
}

function UtilisateursPage() {
  const [state, dispatch] = useReducer(reducer, { utilisateurs: [], loading: true, error: '' });
  const [magasins, setMagasins] = useState([]);
  const [modal, setModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [filterRole, setFilterRole] = useState('');

  useEffect(() => {
    document.title = 'Admin — Utilisateurs | ToolShare';
    fetchMagasins().then(setMagasins);
    fetchUtilisateurs().then((d) => dispatch({ type: 'SET', payload: d }))
      .catch(() => dispatch({ type: 'ERROR', payload: 'Impossible de charger les utilisateurs.' }));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleCreate = async (body) => {
    setSubmitting(true);
    try {
      const u = await createUtilisateur(body);
      dispatch({ type: 'ADD', payload: u });
      setModal(null);
      showToast('Utilisateur créé.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
    finally { setSubmitting(false); }
  };

  const handleUpdate = async (body) => {
    setSubmitting(true);
    try {
      const u = await updateUtilisateur(modal.utilisateur._id, body);
      dispatch({ type: 'UPDATE', payload: u });
      setModal(null);
      showToast('Utilisateur modifié.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
    finally { setSubmitting(false); }
  };

  const toggleActif = async (u) => {
    try {
      const updated = await updateUtilisateur(u._id, { actif: !u.actif });
      dispatch({ type: 'UPDATE', payload: updated });
      showToast(updated.actif ? 'Compte activé.' : 'Compte désactivé.');
    } catch (err) { showToast(err.response?.data?.message || 'Erreur.'); }
  };

  const filtered = filterRole ? state.utilisateurs.filter((u) => u.role === filterRole) : state.utilisateurs;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Administration</p>
          <h1 className="text-2xl font-bold text-slate-900">Utilisateurs</h1>
        </div>
        <button type="button" onClick={() => setModal({ type: 'create' })}
          className="flex items-center gap-2 rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 transition">
          <Plus className="h-4 w-4" /> Nouvel utilisateur
        </button>
      </div>

      <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}
        className="mb-6 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none">
        <option value="">Tous les rôles</option>
        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>

      {toast && <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{toast}</div>}
      {state.error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}

      {state.loading ? <p className="text-sm text-slate-500">Chargement…</p> : filtered.length === 0 ? <p className="text-sm text-slate-500">Aucun utilisateur.</p> : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Nom</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Email</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Rôle</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Magasin</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Statut</th>
                <th className="px-6 py-3 text-right font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-medium text-slate-900">{u.nom}</td>
                  <td className="px-6 py-4 text-slate-600">{u.email}</td>
                  <td className="px-6 py-4"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_COLORS[u.role]}`}>{u.role}</span></td>
                  <td className="px-6 py-4 text-slate-600">{u.magasin?.nom ?? '—'}</td>
                  <td className="px-6 py-4"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => setModal({ type: 'edit', utilisateur: u })}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-700 transition" title="Modifier">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => toggleActif(u)}
                        className={`rounded-lg border p-1.5 transition ${u.actif ? 'border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600' : 'border-slate-200 text-slate-500 hover:bg-green-50 hover:text-green-600'}`}
                        title={u.actif ? 'Désactiver' : 'Activer'}>
                        {u.actif ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.type === 'create' && (
        <Modal title="Nouvel utilisateur" onClose={() => setModal(null)}>
          <UserForm magasins={magasins} onSubmit={handleCreate} onCancel={() => setModal(null)} submitting={submitting} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Modifier l'utilisateur" onClose={() => setModal(null)}>
          <UserForm
            initial={{ nom: modal.utilisateur.nom, email: modal.utilisateur.email, role: modal.utilisateur.role, magasin: modal.utilisateur.magasin?._id ?? modal.utilisateur.magasin ?? '' }}
            magasins={magasins} onSubmit={handleUpdate} onCancel={() => setModal(null)} submitting={submitting}
          />
        </Modal>
      )}
    </div>
  );
}

export default UtilisateursPage;
