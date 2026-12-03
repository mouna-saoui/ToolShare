import apiClient from './client';

export const recordSortie = async (reservationId) => {
  const { data } = await apiClient.post(`/emprunts/${reservationId}/sortie`);
  return data.data;
};

export const recordRetour = async (empruntId, etatRetour) => {
  const { data } = await apiClient.post(`/emprunts/${empruntId}/retour`, { etatRetour });
  return data.data;
};

export const fetchRetards = async () => {
  const { data } = await apiClient.get('/emprunts/retards');
  return data.data;
};

export const fetchMouvements = async () => {
  const { data } = await apiClient.get('/emprunts/mouvements');
  return data.data;
};
