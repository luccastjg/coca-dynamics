import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../contexts/AppContext';

export const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const { handleLogin, t } = useApp();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!handleLogin(username, password)) {
      setError(true);
    }
  };

  const bgUrl = `http://${window.location.hostname}:3001/imgs/login_back.jpg`;
  const loginLogoUrl = `http://${window.location.hostname}:3001/imgs/siac-01_1.png`;

  return (
    <div 
      className="login-container"
      style={{
        backgroundImage: `linear-gradient(rgba(10, 10, 10, 0.65), rgba(10, 10, 10, 0.85)), url(${bgUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="login-card glass-card"
      >
        <div className="login-header">
          <img src={loginLogoUrl} alt="Logo" className="login-logo" />
          <h2>{t('app_title')}</h2>
          <p>{t('app_subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login-username">{t('login_username_label')}</label>
            <input 
              id="login-username"
              type="text" 
              placeholder={t('login_username_placeholder')} 
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(false); }}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">{t('login_password_label')}</label>
            <input 
              id="login-password"
              type="password" 
              placeholder={t('login_password_placeholder')} 
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(false); }}
              required
            />
          </div>
          {error && <p className="login-error">{t('login_error')}</p>}
          <button type="submit" className="primary-btn login-btn">{t('login_btn')}</button>
        </form>
      </motion.div>
    </div>
  );
};
