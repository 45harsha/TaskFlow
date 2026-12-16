import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  updateUserProfile,
} from '../api/authApi';

const AuthContext = createContext(null);

const TOKEN_KEY = 'taskflow_token';
const USER_KEY = 'taskflow_user';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = (newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Validate stored JWT with backend on initial load
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }
      try {
        const res = await fetchCurrentUser();
        if (isMounted && res.user) {
          setUser(res.user);
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        }
      } catch {
        if (isMounted) logout();
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifySession();

    const handleUnauthorized = () => logout();
    window.addEventListener('taskflow:unauthorized', handleUnauthorized);

    return () => {
      isMounted = false;
      window.removeEventListener('taskflow:unauthorized', handleUnauthorized);
    };
  }, [token, logout]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    persistSession(data.token, data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    persistSession(data.token, data.user);
    return data;
  };

  const updateProfile = async (payload) => {
    const data = await updateUserProfile(payload);
    if (data.user) {
      setUser(data.user);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
