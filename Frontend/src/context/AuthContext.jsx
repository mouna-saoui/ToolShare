import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchProfileRequest, loginRequest } from '../api/authApi';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../api/client';

const AuthContext = createContext(null);

/**
 * Provides authentication state and actions across the application.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isInitializing, setIsInitializing] = useState(() => Boolean(getStoredToken()));

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setIsInitializing(false);
      return;
    }

    let cancelled = false;
    fetchProfileRequest()
      .then((profile) => {
        if (!cancelled) setUser(profile);
      })
      .catch(() => {
        if (!cancelled) logout();
      })
      .finally(() => {
        if (!cancelled) setIsInitializing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const login = useCallback(async ({ email, motDePasse, remember }) => {
    const result = await loginRequest({ email, motDePasse });
    setStoredToken(result.token, remember);
    setToken(result.token);
    setUser(result.utilisateur);
    return result.utilisateur;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isInitializing,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access authentication context.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.');
  }
  return context;
}
