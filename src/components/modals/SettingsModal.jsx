import React from 'react';
import { motion } from 'framer-motion';
import { Settings, X, Moon, Sun } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const FlagBR = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" style={{ borderRadius: '4px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}>
    <rect width="24" height="24" fill="#009b3a" />
    <polygon points="12,4 21,12 12,20 3,12" fill="#fedf00" />
    <circle cx="12" cy="12" r="5" fill="#002776" />
    <path d="M 8.5,13 A 5,5 0 0,1 15.5,13 A 4.5,4.5 0 0,0 8.5,13" fill="#ffffff" />
  </svg>
);

const FlagUS = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" style={{ borderRadius: '4px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}>
    <rect width="24" height="24" fill="#ffffff" />
    <rect y="0" width="24" height="1.85" fill="#b22234" />
    <rect y="3.7" width="24" height="1.85" fill="#b22234" />
    <rect y="7.4" width="24" height="1.85" fill="#b22234" />
    <rect y="11.1" width="24" height="1.85" fill="#b22234" />
    <rect y="14.8" width="24" height="1.85" fill="#b22234" />
    <rect y="18.5" width="24" height="1.85" fill="#b22234" />
    <rect y="22.2" width="24" height="1.8" fill="#b22234" />
    <rect width="11" height="12.9" fill="#3c3b6e" />
    <circle cx="2.2" cy="2.2" r="0.5" fill="#ffffff" />
    <circle cx="4.4" cy="2.2" r="0.5" fill="#ffffff" />
    <circle cx="6.6" cy="2.2" r="0.5" fill="#ffffff" />
    <circle cx="8.8" cy="2.2" r="0.5" fill="#ffffff" />
    <circle cx="3.3" cy="4.3" r="0.5" fill="#ffffff" />
    <circle cx="5.5" cy="4.3" r="0.5" fill="#ffffff" />
    <circle cx="7.7" cy="4.3" r="0.5" fill="#ffffff" />
    <circle cx="2.2" cy="6.4" r="0.5" fill="#ffffff" />
    <circle cx="4.4" cy="6.4" r="0.5" fill="#ffffff" />
    <circle cx="6.6" cy="6.4" r="0.5" fill="#ffffff" />
    <circle cx="8.8" cy="6.4" r="0.5" fill="#ffffff" />
    <circle cx="3.3" cy="8.5" r="0.5" fill="#ffffff" />
    <circle cx="5.5" cy="8.5" r="0.5" fill="#ffffff" />
    <circle cx="7.7" cy="8.5" r="0.5" fill="#ffffff" />
    <circle cx="2.2" cy="10.6" r="0.5" fill="#ffffff" />
    <circle cx="4.4" cy="10.6" r="0.5" fill="#ffffff" />
    <circle cx="6.6" cy="10.6" r="0.5" fill="#ffffff" />
    <circle cx="8.8" cy="10.6" r="0.5" fill="#ffffff" />
  </svg>
);

const FlagDE = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" style={{ borderRadius: '4px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}>
    <rect width="24" height="8" fill="#000000" />
    <rect y="8" width="24" height="8" fill="#dd0000" />
    <rect y="16" width="24" height="8" fill="#ffce00" />
  </svg>
);

const FlagES = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" style={{ borderRadius: '4px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}>
    <rect width="24" height="6" fill="#c60b1e" />
    <rect y="6" width="24" height="12" fill="#ffc400" />
    <rect y="18" width="24" height="6" fill="#c60b1e" />
    <circle cx="6" cy="12" r="2.2" fill="#c60b1e" />
    <circle cx="6" cy="12" r="1.2" fill="#ffc400" />
  </svg>
);

const FlagRU = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" style={{ borderRadius: '4px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}>
    <rect width="24" height="8" fill="#ffffff" />
    <rect y="8" width="24" height="8" fill="#0039a6" />
    <rect y="16" width="24" height="8" fill="#d52b1e" />
  </svg>
);

export const SettingsModal = ({ onClose }) => {
  const { theme, setTheme, language, setLanguage, t } = useApp();

  const languages = [
    { code: 'pt-BR', name: 'Português (BR)', flag: <FlagBR /> },
    { code: 'en', name: 'English (US)', flag: <FlagUS /> },
    { code: 'de', name: 'Deutsch', flag: <FlagDE /> },
    { code: 'es', name: 'Español', flag: <FlagES /> },
    { code: 'ru', name: 'Русский', flag: <FlagRU /> }
  ];

  return (
    <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="settings-title" className="add-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}>
        <div className="modal-header">
          <div className="header-info">
            <Settings size={20} className="text-primary" />
            <h3 id="settings-title">{t('settings_modal_title')}</h3>
          </div>
          <button className="close-btn" aria-label="Fechar modal" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="add-form" style={{ paddingBottom: '8px' }}>
          <div className="form-group">
            <label>{t('settings_theme_label')}</label>
            <div className="theme-options">
              <button 
                className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <Moon size={20} />
                <span>{t('settings_theme_dark')}</span>
              </button>
              <button 
                className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <Sun size={20} />
                <span>{t('settings_theme_light')}</span>
              </button>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '20px', marginBottom: '8px' }}>
            <label>{t('settings_language_label')}</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '12px' }}>
              {languages.map((lang, index) => {
                const isLastAndOdd = index === languages.length - 1 && languages.length % 2 !== 0;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 14px',
                      background: language === lang.code ? 'var(--primary)' : 'var(--bg-card)',
                      border: language === lang.code ? '1.5px solid var(--primary)' : '1.5px solid var(--border)',
                      borderRadius: '12px',
                      color: language === lang.code ? '#ffffff' : 'var(--text-muted)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'left',
                      gridColumn: isLastAndOdd ? 'span 2' : 'span 1'
                    }}
                    className={`lang-btn ${language === lang.code ? 'active' : ''}`}
                  >
                    {lang.flag}
                    <span style={{ fontSize: '13px', fontWeight: '500' }}>{lang.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ paddingTop: '16px' }}>
          <button className="primary-btn" style={{ width: '100%' }} onClick={onClose}>{t('settings_btn_save')}</button>
        </div>
      </motion.div>
    </motion.div>
  );
};
