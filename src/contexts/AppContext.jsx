import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../utils/translations';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('coca_session');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('coca_theme') || 'dark');
  const [language, setLanguage] = useState(() => localStorage.getItem('coca_language') || 'pt-BR');

  const API_BASE = `http://${window.location.hostname}:3001`;

  useEffect(() => {
    localStorage.setItem('coca_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('coca_language', language);
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const t = (key, variables = {}) => {
    let text = translations[language]?.[key] || translations['pt-BR']?.[key] || key;
    Object.keys(variables).forEach(vKey => {
      text = text.replace(`{${vKey}}`, variables[vKey]);
    });
    return text;
  };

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
    <AppContext.Provider value={{ user, theme, setTheme, language, setLanguage, t, handleLogin, handleLogout, API_BASE }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
