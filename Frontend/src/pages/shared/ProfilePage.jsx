import { useEffect, useState } from 'react';
import { changePassword, updateProfile } from '../../api/utilisateurApi';
import { useAuth } from '../../context/AuthContext';

function ProfilePage() {
  const { user } = useAuth();
  const [profileForm, setProfileForm] = useState({ nom: '', email: '' });
  const [pwForm, setPwForm] = useState({ motDePasseActuel: '', nouveauMotDePasse: '' });
  const [profileMsg, setProfileMsg] = useState({ text: '', ok: true });
  const [pwMsg, setPwMsg] = useState({ text: '', ok: true });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    document.title = 'Mon profil | ToolShare';
    if (user) setProfileForm({ nom: user.nom, email: user.email });
  }, [user]);

  const handleProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ text: '' });
    setSavingProfile(true);
    try {
      await updateProfile({ nom: profileForm.nom, email: profileForm.email });
      setProfileMsg({ text: 'Profil mis à jour.', ok: true });
    } catch (err) {
      setProfileMsg({ text: err.response?.data?.message || 'Erreur.', ok: false });
    } finally { setSavingProfile(false); }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    setPwMsg({ text: '' });
    if (pwForm.nouveauMotDePasse.length < 8) { setPwMsg({ text: '8 caractères minimum.', ok: false }); return; }
    setSavingPw(true);
    try {
      await changePassword(pwForm);
      setPwMsg({ text: 'Mot de passe modifié.', ok: true });
      setPwForm({ motDePasseActuel: '', nouveauMotDePasse: '' });
    } catch (err) {
      setPwMsg({ text: err.response?.data?.message || 'Erreur.', ok: false });
    } finally { setSavingPw(false); }
  };

  return (
    <div className="p-8 max-w-xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Mon compte</p>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Mon profil</h1>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
        <h2 className="font-semibold text-slate-800 mb-4">Informations personnelles</h2>
        <form onSubmit={handleProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
            <input value={profileForm.nom} onChange={(e) => setProfileForm((f) => ({ ...f, nom: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input type="email" value={profileForm.email} onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          {profileMsg.text && <p className={`text-sm ${profileMsg.ok ? 'text-green-600' : 'text-red-600'}`}>{profileMsg.text}</p>}
          <button type="submit" disabled={savingProfile}
            className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60 transition">
            {savingProfile ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 mb-4">Changer le mot de passe</h2>
        <form onSubmit={handlePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe actuel</label>
            <input type="password" value={pwForm.motDePasseActuel}
              onChange={(e) => setPwForm((f) => ({ ...f, motDePasseActuel: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nouveau mot de passe</label>
            <input type="password" value={pwForm.nouveauMotDePasse}
              onChange={(e) => setPwForm((f) => ({ ...f, nouveauMotDePasse: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
          </div>
          {pwMsg.text && <p className={`text-sm ${pwMsg.ok ? 'text-green-600' : 'text-red-600'}`}>{pwMsg.text}</p>}
          <button type="submit" disabled={savingPw}
            className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60 transition">
            {savingPw ? 'Modification…' : 'Modifier le mot de passe'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
