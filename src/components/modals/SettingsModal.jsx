import React from 'react';
import { motion } from 'framer-motion';
import { Settings, X, Moon, Sun } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const SettingsModal = ({ onClose }) => {
  const { theme, setTheme } = useApp();

  return (
    <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="settings-title" className="add-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}>
        <div className="modal-header">
          <div className="header-info">
            <Settings size={20} className="text-primary" />
            <h3 id="settings-title">Configurações do Sistema</h3>
          </div>
          <button className="close-btn" aria-label="Fechar modal" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="add-form">
          <div className="form-group">
            <label>Tema da Aplicação</label>
            <div className="theme-options">
              <button 
                className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <Moon size={20} />
                <span>Escuro</span>
              </button>
              <button 
                className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <Sun size={20} />
                <span>Claro</span>
              </button>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="primary-btn" style={{ width: '100%' }} onClick={onClose}>Salvar e Fechar</button>
        </div>
      </motion.div>
    </motion.div>
  );
};
