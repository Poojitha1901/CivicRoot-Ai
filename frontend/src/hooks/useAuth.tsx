import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Role = 'citizen' | 'officer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ── Dummy credentials ──────────────────────────────────────────
// These work without any backend running.
export const DEMO_ACCOUNTS = {
  admin: {
    email: 'admin@civicroot.ai',
    password: 'admin123',
    user: { id: '1', name: 'Ravi Kumar', email: 'admin@civicroot.ai', role: 'admin' as Role },
  },
  officer: {
    email: 'officer@civicroot.ai',
    password: 'officer123',
    user: { id: '2', name: 'Priya Sharma', email: 'officer@civicroot.ai', role: 'officer' as Role, department: 'Roads Department' },
  },
  citizen: {
    email: 'citizen@civicroot.ai',
    password: 'citizen123',
    user: { id: '3', name: 'Vikram Reddy', email: 'citizen@civicroot.ai', role: 'citizen' as Role },
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('civicroot_token'));
  const [loading, setLoading] = useState(true);

  // On mount, restore user from localStorage (fully offline)
  useEffect(() => {
    const storedUser = localStorage.getItem('civicroot_user');
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        logout();
      }
    }
    setLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('civicroot_token', newToken);
    localStorage.setItem('token', newToken); // compatibility for existing API client
    localStorage.setItem('civicroot_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('civicroot_token');
    localStorage.removeItem('token');
    localStorage.removeItem('civicroot_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
