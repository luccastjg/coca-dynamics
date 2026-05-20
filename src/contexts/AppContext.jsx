import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('coca_session');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('coca_theme') || 'dark');

  const API_BASE = `http://${window.location.hostname}:3001`;

  useEffect(() => {
    localStorage.setItem('coca_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleLogin = (username, password) => {
    let loggedUser = null;
    if (username.toUpperCase() === 'ADMIN' && password === 'Cais@123') {
      loggedUser = { username: 'Administrador', role: 'ADMIN' };
    } else if (username.toUpperCase() === 'GERAL' && password === '123') {
      loggedUser = { username: 'Colaborador', role: 'GERAL' };
    }

    if (loggedUser) {
      setUser(loggedUser);
      localStorage.setItem('coca_session', JSON.stringify(loggedUser));
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('coca_session');
  };

  return (
    <AppContext.Provider value={{ user, theme, setTheme, handleLogin, handleLogout, API_BASE }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
