import apiClient from './client';

export const fetchMagasins = async () => {
  const { data } = await apiClient.get('/magasins');
  return data.data.magasins;
};

export const createMagasin = async (body) => {
  const { data } = await apiClient.post('/magasins', body);
  return data.data.magasin;
};

export const updateMagasin = async (id, body) => {
  const { data } = await apiClient.patch(`/magasins/${id}`, body);
  return data.data.magasin;
};

export const deactivateMagasin = async (id) => {
  const { data } = await apiClient.patch(`/magasins/${id}/desactiver`);
  return data.data.magasin;
};
