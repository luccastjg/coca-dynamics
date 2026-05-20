import React from 'react';
import { motion } from 'framer-motion';
import { History, X } from 'lucide-react';
import { getNumericId } from '../../utils/helpers';

export const DetailsModal = ({ person, onClose, onPay, onCancelPay, userRole }) => (
  <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <motion.div role="dialog" aria-modal="true" aria-labelledby="details-title" className="details-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}>
      <div className="modal-header">
        <div className="header-info">
          <History size={20} className="text-primary" />
          <h3 id="details-title">Histórico de {person.main.RAZAO_SOCIAL}</h3>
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
                  <p className="item-reason">{coca.OBSERVACAO_03 || 'Motivo não especificado'}</p>
                  
                  {coca.DT_EMISSAO && (
                    <p className="item-date" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Data de Cadastro: <strong>{new Date(coca.DT_EMISSAO).toLocaleDateString('pt-BR')}</strong>
                    </p>
                  )}
                  
                  {isPaid && coca.DT_RECEBIMENTO && (
                    <p className="item-date" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Data de pagamento: <strong>{new Date(coca.DT_RECEBIMENTO).toLocaleDateString('pt-BR')}</strong>
                    </p>
                  )}
                  {idx === 0 && <span className="recent-tag" style={{ marginTop: '4px', display: 'inline-block' }}>Mais Recente</span>}
                </div>
                {userRole === 'ADMIN' && !isPaid && (
                  <button className="pay-badge-btn" onClick={() => onPay(coca.DOCUMENTO_ID, person.main.RAZAO_SOCIAL)}>Baixar</button>
                )}
                {userRole === 'ADMIN' && isPaid && (
                  <button 
                    className="cancel-badge-btn" 
                    onClick={() => onCancelPay(coca.DOCUMENTO_ID, person.main.RAZAO_SOCIAL)}
                  >
                    Cancelar baixa
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="modal-footer">
        <p>Total: <strong>{person.count} cocas</strong> acumuladas.</p>
        <button className="secondary-btn" onClick={onClose}>Fechar</button>
      </div>
    </motion.div>
  </motion.div>
);
