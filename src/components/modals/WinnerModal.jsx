import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../contexts/AppContext';

export const WinnerModal = ({ name, image, onClose }) => {
  const { t } = useApp();

  return (
    <motion.div className="modal-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="winner-title" className="winner-modal glass-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.5, opacity: 0 }}>
        <div className="winner-confetti" aria-hidden="true">🎉</div>
        <h2 id="winner-title" className="winner-title">{t('winner_modal_title')}</h2>
        {image ? (
          <div className="winner-photo-container">
            <img src={image} alt={name} className="winner-photo" />
            <div className="winner-photo-glow" />
          </div>
        ) : (
          <div className="winner-name-card"><span>{name}</span></div>
        )}
        <div className="winner-info-text">
          <h3>{name}</h3>
          <p className="winner-text">{t('winner_modal_body')}</p>
        </div>
        <button className="primary-btn winner-close" onClick={onClose}>{t('winner_modal_btn')}</button>
      </motion.div>
    </motion.div>
  );
};
