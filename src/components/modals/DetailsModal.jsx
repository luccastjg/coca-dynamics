import React from 'react';
import { motion } from 'framer-motion';
import { History, X } from 'lucide-react';
import { getNumericId } from '../../utils/helpers';
import { useApp } from '../../contexts/AppContext';

export const DetailsModal = ({ person, onClose, onPay, onCancelPay, userRole }) => {
  const { t, language } = useApp();

  return (
    <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="details-title" className="details-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}>
        <div className="modal-header">
          <div className="header-info">
            <History size={20} className="text-primary" />
            <h3 id="details-title">{t('details_history_title', { name: person.main.RAZAO_SOCIAL })}</h3>
          </div>
          <button className="close-btn" aria-label="Fechar modal" onClick={onClose}><X size={20} /></button>
        </div>
        
        <div className="modal-content">
          <div className="history-list">
            {[person.main, ...person.others].sort((a,b) => getNumericId(b.DOCUMENTO_ID) - getNumericId(a.DOCUMENTO_ID)).map((coca, idx) => {
              const isPaid = coca.STATUS === 'B' || !!coca.DT_RECEBIMENTO;
              return (
                <div key={`${coca.DOCUMENTO_ID}-${idx}`} className={`history-item ${idx === 0 ? 'recent' : ''}`}>
                  <div className="item-id">#{coca.DOCUMENTO_ID}</div>
                  <div className="item-details">
                    <p className="item-reason">{coca.OBSERVACAO_03 || t('details_reason_unspecified')}</p>
                    
                    {coca.DT_EMISSAO && (
                      <p className="item-date" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {t('details_date_creation', { date: new Date(coca.DT_EMISSAO).toLocaleDateString(language) })}
                      </p>
                    )}
                    
                    {isPaid && coca.DT_RECEBIMENTO && (
                      <p className="item-date" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {t('details_date_payment', { date: new Date(coca.DT_RECEBIMENTO).toLocaleDateString(language) })}
                      </p>
                    )}
                    {idx === 0 && <span className="recent-tag" style={{ marginTop: '4px', display: 'inline-block' }}>{t('details_tag_recent')}</span>}
                  </div>
                  {userRole === 'ADMIN' && !isPaid && (
                    <button className="pay-badge-btn" onClick={() => onPay(coca.DOCUMENTO_ID, person.main.RAZAO_SOCIAL)}>{t('btn_pay_coca')}</button>
                  )}
                  {userRole === 'ADMIN' && isPaid && (
                    <button 
                      className="cancel-badge-btn" 
                      onClick={() => onCancelPay(coca.DOCUMENTO_ID, person.main.RAZAO_SOCIAL)}
                    >
                      {t('btn_cancel_settle')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <p>{t('details_total_label', { count: person.count })}</p>
          <button className="secondary-btn" onClick={onClose}>{t('btn_close')}</button>
        </div>
      </motion.div>
    </motion.div>
  );
};
