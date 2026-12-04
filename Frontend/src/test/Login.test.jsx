import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Login from '../pages/auth/Login';

const mockLogin = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: mockLogin }),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => mockNavigate };
});

const renderLogin = () =>
  render(<MemoryRouter><Login /></MemoryRouter>);

beforeEach(() => {
  mockLogin.mockReset();
  mockNavigate.mockReset();
});

test('affiche le formulaire de connexion', () => {
  renderLogin();
  expect(screen.getByRole('heading', { name: /connexion/i })).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/utilisateur@exemple\.com/i)).toBeInTheDocument();
});

test('affiche une erreur si email vide à la soumission', async () => {
  renderLogin();
  fireEvent.click(screen.getByRole('button', { name: /se connecter/i }));
  await waitFor(() => {
    expect(screen.getByText(/adresse e-mail est obligatoire/i)).toBeInTheDocument();
  });
});

test('affiche une erreur si mot de passe vide', async () => {
  renderLogin();
  fireEvent.change(screen.getByPlaceholderText(/utilisateur@exemple\.com/i), {
    target: { value: 'test@test.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: /se connecter/i }));
  await waitFor(() => {
    expect(screen.getByText(/mot de passe est obligatoire/i)).toBeInTheDocument();
  });
});

test('appelle login avec les bonnes valeurs', async () => {
  mockLogin.mockResolvedValue({ role: 'UTILISATEUR' });
  renderLogin();

  fireEvent.change(screen.getByPlaceholderText(/utilisateur@exemple\.com/i), {
    target: { value: 'client@toolshare.com' },
  });
  fireEvent.change(screen.getByPlaceholderText(/entrez votre mot de passe/i), {
    target: { value: 'client123456' },
  });
  fireEvent.click(screen.getByRole('button', { name: /se connecter/i }));

  await waitFor(() => {
    expect(mockLogin).toHaveBeenCalledWith({
      email: 'client@toolshare.com',
      motDePasse: 'client123456',
      remember: false,
    });
  });
});

test("affiche une erreur serveur en cas d'échec", async () => {
  mockLogin.mockRejectedValue({
    response: { data: { message: 'Email ou mot de passe invalide.' } },
  });
  renderLogin();

  fireEvent.change(screen.getByPlaceholderText(/utilisateur@exemple\.com/i), {
    target: { value: 'wrong@test.com' },
  });
  fireEvent.change(screen.getByPlaceholderText(/entrez votre mot de passe/i), {
    target: { value: 'wrongpassword' },
  });
  fireEvent.click(screen.getByRole('button', { name: /se connecter/i }));

  await waitFor(() => {
    expect(screen.getByText(/email ou mot de passe invalide/i)).toBeInTheDocument();
  });
});
