import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const AddCollaboratorModal = ({ onClose, onSave, apiBase }) => {
  const { t } = useApp();
  const [name, setName] = useState('');
  const [nextId, setNextId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${apiBase}/api/next-cadastro-id`)
      .then(res => res.json())
      .then(data => {
        setNextId(data.nextId);
        setLoading(false);
      });
  }, [apiBase]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !nextId) return;
    onSave({ cadastroId: nextId, name: name.toUpperCase() });
  };

  return (
    <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="add-collab-title" className="add-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}>
        <div className="modal-header">
          <div className="header-info">
            <Users size={20} className="text-primary" />
            <h3 id="add-collab-title">{t('add_collab_title')}</h3>
          </div>
          <button className="close-btn" aria-label="Fechar modal" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="add-form">
          <div className="form-group">
            <label htmlFor="add-collab-id">{t('add_collab_id_label')}</label>
            <input id="add-collab-id" type="text" value={loading ? t('stat_waiting') : nextId} disabled className="disabled-input" />
          </div>

          <div className="form-group">
            <label htmlFor="add-collab-name">{t('add_collab_name_label')}</label>
            <input 
              id="add-collab-name"
              type="text" 
              placeholder={t('add_collab_name_placeholder')} 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>{t('btn_cancel')}</button>
            <button type="submit" className="primary-btn">{t('add_collab_btn_save')}</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
