import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, X } from 'lucide-react';

export const AddCollaboratorModal = ({ onClose, onSave, apiBase }) => {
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
            <h3 id="add-collab-title">Novo Colaborador</h3>
          </div>
          <button className="close-btn" aria-label="Fechar modal" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="add-form">
          <div className="form-group">
            <label htmlFor="add-collab-id">Número de cadastro (Automático)</label>
            <input id="add-collab-id" type="text" value={loading ? 'Carregando...' : nextId} disabled className="disabled-input" />
          </div>

          <div className="form-group">
            <label htmlFor="add-collab-name">Nome / Razão Social</label>
            <input 
              id="add-collab-name"
              type="text" 
              placeholder="Digite o nome completo..." 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>Cancelar</button>
            <button type="submit" className="primary-btn">Cadastrar</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
