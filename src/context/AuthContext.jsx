import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  TOKEN_KEY,
  decodeToken,
  isTokenValid,
  clearSessionStorage,
  readStoredToken,
} from './authUtils';

// Re-exported for backwards compatibility with existing imports.
// eslint-disable-next-line react-refresh/only-export-components
export { decodeToken };

// setTimeout overflows (fires immediately) above 2^31-1 ms (~24.8 days).
const MAX_TIMEOUT_MS = 2_147_483_647;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Single source of truth: the token. `user` is derived from it.
  const [token, setToken] = useState(readStoredToken);

  const user = useMemo(() => (token ? decodeToken(token) : null), [token]);

  const login = useCallback((newToken) => {
    if (!isTokenValid(newToken)) {
      throw new Error('Received an invalid or expired session token.');
    }
    // Drop any profile/session data cached by a previous account.
    clearSessionStorage();
    const decoded = decodeToken(newToken);
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem('token', newToken);
    if (decoded?.role) localStorage.setItem('userRole', decoded.role);
    setToken(newToken);
    return decoded;
  }, []);

  const logout = useCallback(() => {
    clearSessionStorage();
    setToken(null);
  }, []);

  // Auto-logout when the token expires.
  useEffect(() => {
    if (!user?.exp) return;
    const msUntilExpiry = Math.max(0, user.exp * 1000 - Date.now());
    if (msUntilExpiry > MAX_TIMEOUT_MS) return;
    const timer = setTimeout(logout, msUntilExpiry);
    return () => clearTimeout(timer);
  }, [user, logout]);

  // Keep multiple tabs in sync (logout/login in one tab applies to all).
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== null && e.key !== TOKEN_KEY) return;
      setToken(readStoredToken());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(token), login, logout }),
    [user, token, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export default AuthContext;
