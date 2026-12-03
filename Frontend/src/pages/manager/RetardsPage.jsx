import { useEffect, useState } from 'react';
import { fetchRetards } from '../../api/empruntApi';

function RetardsPage() {
  const [retards, setRetards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Gestionnaire — Retards | ToolShare';
    fetchRetards().then(setRetards).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600 mb-1">Gestionnaire</p>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Emprunts en retard</h1>

      {loading ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : retards.length === 0 ? (
        <div className="rounded-xl border border-green-200 bg-green-50 px-6 py-8 text-center">
          <p className="font-semibold text-green-700">Aucun retard 🎉</p>
          <p className="text-sm text-green-600 mt-1">Tous les emprunts sont dans les délais.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-red-200 bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-red-50 border-b border-red-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-red-700">Matériel</th>
                <th className="px-6 py-3 text-left font-semibold text-red-700">Fin prévue</th>
                <th className="px-6 py-3 text-left font-semibold text-red-700">Retard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-100">
              {retards.map((e) => {
                const dateFin = new Date(e.reservation?.dateFin);
                const heuresRetard = Math.floor((Date.now() - dateFin) / 3600000);
                return (
                  <tr key={e._id} className="hover:bg-red-50 transition">
                    <td className="px-6 py-4 font-medium text-slate-900">{e.reservation?.materiel?.nom ?? '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{dateFin.toLocaleString('fr-FR')}</td>
                    <td className="px-6 py-4 font-semibold text-red-600">{heuresRetard}h de retard</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default RetardsPage;
