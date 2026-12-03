import { MapPin, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchMagasins } from '../../api/magasinApi';

function MagasinsPage() {
  const [magasins, setMagasins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'Magasins | ToolShare';
    fetchMagasins()
      .then(setMagasins)
      .catch(() => setError('Impossible de charger les magasins.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = magasins.filter(
    (m) => m.actif && m.nom.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Espace client</p>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Magasins disponibles</h1>

      <input
        type="search"
        placeholder="Rechercher un magasin…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-6 w-full max-w-sm rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
      />

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-500">Aucun magasin trouvé.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <div key={m._id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div className="flex items-start gap-3 mb-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                  <Package className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900">{m.nom}</h2>
                  <span className="inline-block mt-0.5 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                    Actif
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{m.adresse}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MagasinsPage;
