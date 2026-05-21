import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const LogoutConfirmModal = ({ onConfirm, onCancel }) => {
  const { t } = useApp();

  return (
    <motion.div className="modal-overlay" onClick={onCancel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="logout-title" className="confirm-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
        <div className="confirm-icon"><AlertCircle size={40} className="text-primary" /></div>
        <h3 id="logout-title">{t('logout_confirm_title')}</h3>
        <p>{t('logout_confirm_body')}</p>
        <div className="confirm-actions">
          <button className="secondary-btn" onClick={onCancel}>{t('btn_cancel')}</button>
          <button className="primary-btn" onClick={onConfirm} style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}>{t('btn_logout')}</button>
        </div>
      </motion.div>
    </motion.div>
  );
};
