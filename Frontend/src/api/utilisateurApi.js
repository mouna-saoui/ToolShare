import apiClient from './client';

export const fetchUtilisateurs = async (params = {}) => {
  const { data } = await apiClient.get('/utilisateurs', { params });
  return data.data.utilisateurs;
};

export const createUtilisateur = async (body) => {
  const { data } = await apiClient.post('/utilisateurs', body);
  return data.data.utilisateur;
};

export const updateUtilisateur = async (id, body) => {
  const { data } = await apiClient.patch(`/utilisateurs/${id}`, body);
  return data.data.utilisateur;
};

export const fetchProfile = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data.data.utilisateur;
};

export const updateProfile = async (body) => {
  const { data } = await apiClient.patch('/auth/me', body);
  return data.data.utilisateur;
};

export const changePassword = async (body) => {
  const { data } = await apiClient.patch('/auth/change-password', body);
  return data;
};
