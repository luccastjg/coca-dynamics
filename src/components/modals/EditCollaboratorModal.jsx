import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Users, Pencil, Camera, X } from 'lucide-react';

export const EditCollaboratorModal = ({ collaborator, apiBase, onClose, onSave, userRole }) => {
  const [name, setName] = useState(collaborator.RAZAO_SOCIAL);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetch(`${apiBase}/api/collaborator-photo/${collaborator.CADASTRO_ID}`)
      .then(res => res.json())
      .then(data => { if (data.found) setPhotoPreview(data.photo); })
      .catch(() => setPhotoPreview(null));
  }, [collaborator, apiBase]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedPhoto(reader.result);
      setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;
    if (selectedPhoto && userRole === 'ADMIN') {
      setUploading(true);
      try {
        await fetch(`${apiBase}/api/collaborator-photo/${collaborator.CADASTRO_ID}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ photo: selectedPhoto })
        });
      } catch (err) {
        console.error('Erro ao enviar foto:', err);
      }
      setUploading(false);
    }
    onSave(name.toUpperCase());
  };

  return (
    <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="edit-collab-title" className="add-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}>
        <div className="modal-header">
          <div className="header-info">
            <Pencil size={20} className="text-primary" />
            <h3 id="edit-collab-title">{userRole === 'ADMIN' ? 'Editar Colaborador' : 'Dados do Colaborador'}</h3>
          </div>
          <button className="close-btn" aria-label="Fechar modal" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="edit-photo-section">
          {photoPreview ? (
            <img src={photoPreview} alt={collaborator.RAZAO_SOCIAL} className="edit-preview-photo" />
          ) : (
            <div className="edit-photo-placeholder">
              <Users size={40} />
              <span>Sem foto cadastrada</span>
            </div>
          )}
          {userRole === 'ADMIN' && (
            <>
              <input
                id="edit-collab-photo"
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <button
                type="button"
                className="secondary-btn photo-upload-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={16} style={{ marginRight: '6px' }} />
                {photoPreview ? 'Alterar Foto' : 'Adicionar Foto'}
              </button>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="add-form">
          <div className="form-group">
            <label htmlFor="edit-collab-id">Número de cadastro</label>
            <input id="edit-collab-id" type="text" value={collaborator.CADASTRO_ID} disabled className="disabled-input" />
          </div>

          <div className="form-group">
            <label htmlFor="edit-collab-name">Nome / Razão Social</label>
            <input
              id="edit-collab-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus={userRole === 'ADMIN'}
              disabled={userRole !== 'ADMIN'}
              className={userRole !== 'ADMIN' ? 'disabled-input' : ''}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              {userRole === 'ADMIN' ? 'Cancelar' : 'Fechar'}
            </button>
            {userRole === 'ADMIN' && (
              <button type="submit" className="primary-btn" disabled={uploading}>
                {uploading ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
