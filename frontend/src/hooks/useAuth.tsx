import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE_URL } from '../services/api';

export type Role = 'citizen' | 'officer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
  departmentId?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  authError: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'civicroot_token';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toUser(value: unknown): User {
  if (!isRecord(value) || (typeof value.id !== 'number' && typeof value.id !== 'string')
      || typeof value.name !== 'string' || typeof value.email !== 'string'
      || (value.role !== 'citizen' && value.role !== 'officer' && value.role !== 'admin')) {
    throw new Error('The server returned an invalid user profile.');
  }

  return {
    id: String(value.id),
    name: value.name,
    email: value.email,
    role: value.role,
    ...(typeof value.department_id === 'number' ? { departmentId: value.department_id } : {}),
  };
}

async function responseError(response: Response): Promise<Error> {
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.detail === 'string') {
      return new Error(body.detail);
    }
    if (isRecord(body) && Array.isArray(body.detail)) {
      const messages = body.detail
        .filter((item): item is Record<string, unknown> => isRecord(item))
        .map((item) => item.msg)
        .filter((message): message is string => typeof message === 'string');
      if (messages.length) return new Error(messages.join(', '));
    }
  } catch {
    // Use the HTTP status when the server does not return JSON.
  }
  return new Error(`Request failed (${response.status} ${response.statusText}).`);
}

export function dashboardForRole(role: Role): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'officer') return '/officer/dashboard';
  return '/citizen/dashboard';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const storedToken = localStorage.getItem(TOKEN_KEY);
    localStorage.removeItem('token');
    localStorage.removeItem('civicroot_user');

    if (storedToken) {
      setToken(storedToken);
      fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${storedToken}` },
      }).then(async (response) => {
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem(TOKEN_KEY);
            if (active) setToken(null);
          } else {
            throw await responseError(response);
          }
          return null;
        }
        return toUser(await response.json());
      }).then((profile) => {
        if (active && profile) setUser(profile);
      }).catch((error: unknown) => {
        if (active) {
          setAuthError(error instanceof Error ? error.message : 'Unable to restore your session.');
        }
      }).finally(() => {
        if (active) setLoading(false);
      });
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: email.trim(), password }),
    });
    if (!response.ok) throw await responseError(response);

    const result: unknown = await response.json();
    if (!isRecord(result) || typeof result.access_token !== 'string' || !result.access_token) {
      throw new Error('The server did not return a valid access token.');
    }

    const accessToken = result.access_token;
    const profileResponse = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileResponse.ok) throw await responseError(profileResponse);

    const profile = toUser(await profileResponse.json());
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.removeItem('token');
    localStorage.removeItem('civicroot_user');
    setToken(accessToken);
    setUser(profile);
    setAuthError(null);
    return profile;
  };

  const register = async (name: string, email: string, password: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
    });
    if (!response.ok) throw await responseError(response);
    return login(email, password);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('token');
    localStorage.removeItem('civicroot_user');
    setToken(null);
    setUser(null);
    setAuthError(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, authError, login, register, logout, loading }}>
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
