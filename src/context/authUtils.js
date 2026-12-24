// Shared auth helpers (kept out of AuthContext.jsx so Fast Refresh keeps working).

export const TOKEN_KEY = 'edu_token';
// Every key the app has ever used to persist session data. Logout wipes all of them
// so no stale token/role/profile can "resurrect" a session after signing out.
export const SESSION_KEYS = [
  'edu_token',
  'token',
  'userRole',
  'edu_user_name',
  'edu_avatar_url',
  'edu_demo_enrolled_courses',
];

const ASPNET_ID_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
const ASPNET_ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
const ASPNET_NAME_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name';
const ASPNET_EMAIL_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress';

export function decodeToken(token) {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return {
      id: decoded.id || decoded.userId || decoded.nameid || decoded.sub || decoded[ASPNET_ID_CLAIM] || '',
      email: decoded.email || decoded[ASPNET_EMAIL_CLAIM] || decoded[ASPNET_NAME_CLAIM] || '',
      name: decoded.name || decoded['fullName'] || decoded[ASPNET_NAME_CLAIM] || '',
      role: (() => {
        const r = decoded.role ?? decoded.roles ?? decoded[ASPNET_ROLE_CLAIM] ?? '';
        return Array.isArray(r) ? r[0] || '' : String(r || '');
      })(),
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

export function isTokenValid(token) {
  if (!token || typeof token !== 'string') return false;
  const user = decodeToken(token);
  if (!user) return false;
  // Tokens without an exp claim are treated as non-expiring.
  if (!user.exp) return true;
  return user.exp * 1000 > Date.now();
}

export function clearSessionStorage() {
  SESSION_KEYS.forEach((k) => localStorage.removeItem(k));
}

/** Returns a valid stored token, or null (and cleans up invalid/expired leftovers). */
export function readStoredToken() {
  const stored = localStorage.getItem(TOKEN_KEY) || localStorage.getItem('token');
  if (stored && isTokenValid(stored)) return stored;
  if (stored) clearSessionStorage();
  return null;
}

/** Normalised lowercase role: 'admin' | 'instructor' | 'student' | ''. */
export function normalizeRole(role) {
  const r = (role || '').toString().toLowerCase();
  if (r === 'teacher') return 'instructor';
  return r;
}

export function homePathForRole(role) {
  const r = normalizeRole(role);
  if (r === 'admin') return '/admin';
  if (r === 'instructor') return '/dashboard';
  return '/courses';
}
