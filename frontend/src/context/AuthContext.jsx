import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { saveAuthToken, setAuthToken } from '../services/api.js';

const AuthContext = createContext(null);

const isEmailLike = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const normalizeUser = (raw = {}) => {
  const normalized = {
    ...raw,
    username: raw.username || raw.full_name || raw.name || '',
    email: raw.email || '',
    age: raw.age ?? raw.profile?.age ?? null,
    gender: raw.gender ?? raw.profile?.gender ?? '',
    height: raw.height ?? raw.profile?.height ?? null,
    weight: raw.weight ?? raw.profile?.weight ?? null,
    health_goal: raw.health_goal ?? raw.profile?.health_goal ?? '',
    profile_image: raw.profile_image || raw.profile?.profile_image || ''
  };

  if (isEmailLike(normalized.username)) {
    normalized.username = '';
  }

  return normalized;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('smartfoodie_token');
      const savedUser = localStorage.getItem('foodie_user');

      if (savedToken) {
        setAuthToken(savedToken);
        try {
          const response = await api.get('/auth/me');
          const profileUser = normalizeUser({ ...response.data, token: savedToken });
          setUser(profileUser);
          localStorage.setItem('foodie_user', JSON.stringify(profileUser));
        } catch {
          localStorage.removeItem('foodie_user');
          localStorage.removeItem('smartfoodie_token');
          if (savedUser) {
            try {
              const parsed = JSON.parse(savedUser);
              const cachedUser = normalizeUser(parsed);
              if (cachedUser.username) {
                setUser(cachedUser);
              }
            } catch {
              // ignore invalid cache
            }
          }
        }
      } else if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          const normalized = normalizeUser(parsed);
          if (normalized.username) {
            setUser(normalized);
          } else {
            localStorage.removeItem('foodie_user');
          }
        } catch {
          localStorage.removeItem('foodie_user');
        }
      }

      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (userData) => {
    if (userData.token) {
      saveAuthToken(userData.token);
      try {
        const response = await api.get('/auth/me');
        const profileUser = normalizeUser({ ...response.data, token: userData.token });
        setUser(profileUser);
        localStorage.setItem('foodie_user', JSON.stringify(profileUser));
        return profileUser;
      } catch {
        const fallbackUser = normalizeUser({ ...userData, token: userData.token });
        if (fallbackUser.username) {
          setUser(fallbackUser);
          localStorage.setItem('foodie_user', JSON.stringify(fallbackUser));
          return fallbackUser;
        }
        localStorage.removeItem('foodie_user');
        return null;
      }
    }

    const normalized = normalizeUser(userData);
    setUser(normalized);
    localStorage.setItem('foodie_user', JSON.stringify(normalized));
    return normalized;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('foodie_user');
    localStorage.removeItem('smartfoodie_token');
    setAuthToken(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};