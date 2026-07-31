// Authentication context stores the current user and JWT in one shared place.
import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

// Convenience hook so components do not import the raw context directly.
export function useAuth() {
  return useContext(AuthContext);
}

// Provides login/logout helpers and restores the user after a page refresh.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const auth = useMemo(() => ({
    user,
    login: (nextUser, token) => {
      localStorage.setItem('user', JSON.stringify(nextUser));
      localStorage.setItem('token', token);
      setUser(nextUser);
    },
    logout: () => {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      setUser(null);
    }
  }), [user]);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
