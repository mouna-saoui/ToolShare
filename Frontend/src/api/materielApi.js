import apiClient from './client';

export const fetchMateriels = async (params = {}) => {
  const { data } = await apiClient.get('/materiels', { params });
  return data.data.materiels;
};

export const createMateriel = async (body) => {
  const { data } = await apiClient.post('/materiels', body);
  return data.data.materiel;
};

export const updateMateriel = async (id, body) => {
  const { data } = await apiClient.patch(`/materiels/${id}`, body);
  return data.data.materiel;
};

export const deactivateMateriel = async (id) => {
  const { data } = await apiClient.patch(`/materiels/${id}/desactiver`);
  return data.data.materiel;
};
