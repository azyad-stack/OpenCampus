import { createContext, useContext, useState } from 'react';
import { courseService } from '../api/courseService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('edulearn_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const data = await courseService.login(email, password);
    if (data.token) localStorage.setItem('edulearn_token', data.token);
    localStorage.setItem('edulearn_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await courseService.register(payload);
    if (data.token) localStorage.setItem('edulearn_token', data.token);
    localStorage.setItem('edulearn_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await courseService.logout();
    localStorage.removeItem('edulearn_token');
    localStorage.removeItem('edulearn_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);