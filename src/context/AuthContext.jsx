import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AUTH_KEY = 'ahahust_accounts';
const DEMO = {
  id: 'demo',
  name: 'Lan Chi',
  email: 'demo@ahahust.edu',
  password: '1234',
};

const AuthContext = createContext(null);

function loadAuth() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
    if (parsed?.users?.length) {
      const users = parsed.users.some((user) => user.email === DEMO.email)
        ? parsed.users
        : [...parsed.users, DEMO];
      const sessionUserId = users.some((user) => user.id === parsed.sessionUserId) ? parsed.sessionUserId : null;
      return { users, sessionUserId };
    }
  } catch {
    /* bản ghi hỏng thì tạo lại tài khoản mẫu */
  }
  return { users: [DEMO], sessionUserId: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadAuth);

  useEffect(() => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  }, [auth]);

  const user = auth.users.find((item) => item.id === auth.sessionUserId) || null;

  const api = useMemo(() => {
    const login = (email, password) => {
      const found = auth.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
      if (!found || found.password !== password) return 'auth.badLogin';
      setAuth((prev) => ({ ...prev, sessionUserId: found.id }));
      return '';
    };

    const register = (name, email, password) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName) return 'auth.needName';
      if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) return 'auth.badEmail';
      if (password.length < 4) return 'auth.shortPassword';
      if (auth.users.some((item) => item.email.toLowerCase() === cleanEmail)) {
        return 'auth.emailTaken';
      }
      const next = { id: `user-${Date.now().toString(36)}`, name: cleanName, email: cleanEmail, password };
      setAuth((prev) => ({ users: [...prev.users, next], sessionUserId: next.id }));
      return '';
    };

    const loginDemo = () => {
      setAuth((prev) => {
        const users = prev.users.some((item) => item.id === DEMO.id) ? prev.users : [...prev.users, DEMO];
        return { users, sessionUserId: DEMO.id };
      });
    };

    const logout = () => setAuth((prev) => ({ ...prev, sessionUserId: null }));

    return { user, login, register, loginDemo, logout, demo: DEMO };
  }, [auth, user]);

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth nằm ngoài AuthProvider');
  return ctx;
}
