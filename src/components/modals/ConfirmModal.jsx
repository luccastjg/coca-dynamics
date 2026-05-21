import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const ConfirmModal = ({ data, onConfirm, onCancel }) => {
  const { t } = useApp();
  const [paymentDate, setPaymentDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  return (
    <motion.div className="modal-overlay" onClick={onCancel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="confirm-title" 
        className="confirm-modal glass-card" 
        onClick={e => e.stopPropagation()} 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="confirm-icon"><AlertCircle size={40} className="text-primary" /></div>
        <h3 id="confirm-title">{t('confirm_title')}</h3>
        <p dangerouslySetInnerHTML={{ __html: t('confirm_body', { docId: `<strong>#${data.docId}</strong>`, name: `<strong>${data.name}</strong>` }) }}></p>
        
        <div className="form-group" style={{ margin: '16px 0', textAlign: 'left', width: '100%' }}>
          <label htmlFor="payment-date" style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {t('confirm_date_label')}
          </label>
          <input 
            id="payment-date"
            type="date" 
            value={paymentDate} 
            onChange={(e) => setPaymentDate(e.target.value)}
            style={{
              width: '100%',
              height: '40px',
              padding: '0 12px',
              background: 'var(--glass)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-main)',
              fontSize: '0.9rem'
            }}
          />
        </div>

        <div className="confirm-actions">
          <button className="secondary-btn" onClick={onCancel}>{t('btn_cancel')}</button>
          <button className="primary-btn" onClick={() => onConfirm(paymentDate)}>{t('btn_confirm')}</button>
        </div>
      </motion.div>
    </motion.div>
  );
};
