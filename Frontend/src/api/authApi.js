import apiClient from './client';

/**
 * Authenticates a user with email and password.
 * @param {{ email: string, motDePasse: string }} credentials
 */
export const loginRequest = async (credentials) => {
  const { data } = await apiClient.post('/auth/login', credentials);
  return data.data;
};

/**
 * Retrieves the currently authenticated user's profile.
 */
export const fetchProfileRequest = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data.data.utilisateur;
};
