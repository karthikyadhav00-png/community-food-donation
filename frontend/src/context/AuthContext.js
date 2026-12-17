import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      const userRole = localStorage.getItem('userRole');

      if (token && userRole) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data.data.user);
          setProfile(res.data.data.profile);
        } catch (error) {
          localStorage.removeItem('token');
          localStorage.removeItem('userRole');
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token, data } = res.data;

    localStorage.setItem('token', token);
    localStorage.setItem('userRole', data.user.role);
    localStorage.setItem('isVerified', data.user.isVerified);

    setUser(data.user);
    setProfile(data.profile);

    return data;
  };

  const register = async (userData) => {
    const res = await authAPI.register(userData);
    const { token, data } = res.data;

    localStorage.setItem('token', token);
    localStorage.setItem('userRole', data.user.role);

    setUser(data.user);
    setProfile(data.profile);

    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('isVerified');
    setUser(null);
    setProfile(null);
  };

  const value = {
    user,
    profile,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;