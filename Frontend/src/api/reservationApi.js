import apiClient from './client';

export const fetchReservations = async (params = {}) => {
  const { data } = await apiClient.get('/reservations', { params });
  return data.data.reservations;
};

export const fetchReservation = async (id) => {
  const { data } = await apiClient.get(`/reservations/${id}`);
  return data.data.reservation;
};

export const createReservation = async (body) => {
  const { data } = await apiClient.post('/reservations', body);
  return data.data.reservation;
};

export const cancelReservation = async (id) => {
  const { data } = await apiClient.patch(`/reservations/${id}/annuler`);
  return data.data.reservation;
};

export const checkDisponibilite = async (params) => {
  const { data } = await apiClient.get('/reservations/disponibilite', { params });
  return data.data;
};
