import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const AddCocaModal = ({ onClose, onSave }) => {
  const { API_BASE, t } = useApp();
  const [nextId, setNextId] = useState(t('stat_waiting'));
  const [collaborators, setCollaborators] = useState([]);
  const [selectedCollab, setSelectedCollab] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/next-id`)
      .then(res => res.json())
      .then(data => setNextId(data.nextId));

    fetch(`${API_BASE}/api/collaborators`)
      .then(res => res.json())
      .then(data => setCollaborators(data));
  }, [API_BASE]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCollab || !reason) {
      alert(t('add_coca_alert_fields'));
      return;
    }
    onSave({
      docId: nextId,
      cadastroId: selectedCollab,
      reason: reason
    });
  };

  return (
    <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="add-coca-title" className="add-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}>
        <div className="modal-header">
          <div className="header-info">
            <Plus size={20} className="text-primary" />
            <h3 id="add-coca-title">{t('add_coca_title')}</h3>
          </div>
          <button className="close-btn" aria-label="Fechar modal" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="add-form">
          <div className="form-group">
            <label htmlFor="add-coca-id">{t('add_coca_id_label')}</label>
            <input id="add-coca-id" type="text" value={nextId} disabled className="disabled-input" />
          </div>

          <div className="form-group">
            <label htmlFor="add-coca-collab">{t('add_coca_collab_label')}</label>
            <select id="add-coca-collab" value={selectedCollab} onChange={(e) => setSelectedCollab(e.target.value)} className="form-select">
              <option value="">{t('add_coca_collab_placeholder')}</option>
              {collaborators.map(c => (
                <option key={c.CADASTRO_ID} value={c.CADASTRO_ID}>{c.RAZAO_SOCIAL}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="add-coca-reason">{t('add_coca_reason_label')}</label>
            <textarea id="add-coca-reason" placeholder={t('add_coca_reason_placeholder')} value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
          </div>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>{t('btn_cancel')}</button>
            <button type="submit" className="primary-btn">{t('add_coca_btn_save')}</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
