import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { Avatar } from '../components/ui/Avatar';
import { resolvePhoto } from '../utils/helpers';
import { EditCollaboratorModal } from '../components/modals/EditCollaboratorModal';

export const Collaborators = ({ searchTerm, onAdd, refreshTrigger }) => {
  const { API_BASE, user, t } = useApp();
  const userRole = user?.role;

  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedCollab, setSelectedCollab] = useState(null);

  const fetchCollaborators = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/collaborators-full`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setCollaborators(data);
        } else {
          setCollaborators([]);
        }
        setLoading(false);
      })
      .catch(() => {
        setCollaborators([]);
        setLoading(false);
      });
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(t('collab_confirm_delete', { name }))) return;
    
    try {
      const res = await fetch(`${API_BASE}/api/collaborators/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        alert(t('collab_delete_success'));
        fetchCollaborators();
      } else {
        alert(t('collab_delete_error', { error: data.error }));
      }
    } catch (err) {
      alert(t('collab_delete_conn_error'));
    }
  };

  useEffect(() => {
    fetchCollaborators();
  }, [refreshTrigger]);

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return collaborators.filter(c => c.RAZAO_SOCIAL.toLowerCase().includes(term));
  }, [collaborators, searchTerm]);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="collaborators-view"
    >
      <div className="action-row">
        <h2>{t('collab_title')}</h2>
        {userRole === 'ADMIN' && (
          <button className="primary-btn" onClick={onAdd}>
            <Plus size={18} /> {t('collab_new_btn')}
          </button>
        )}
      </div>

      <div className="queue-container glass-card">
        {loading ? (
          <div className="skeleton-container">
            <div className="skeleton-row large"></div>
            <div className="skeleton-row"></div>
            <div className="skeleton-row medium"></div>
            <div className="skeleton-row"></div>
            <div className="skeleton-row short"></div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="queue-table">
              <thead>
                <tr>
                  <th>{t('collab_col_id')}</th>
                  <th>{t('collab_col_name')}</th>
                  <th>{t('collab_col_situation')}</th>
                  <th style={{ textAlign: 'right' }}>{t('collab_col_action')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.CADASTRO_ID}>
                    <td>#{c.CADASTRO_ID}</td>
                    <td>
                      <div className="user-cell">
                        <Avatar name={c.RAZAO_SOCIAL} src={resolvePhoto(API_BASE, c.FOTO)} />
                        {c.RAZAO_SOCIAL}
                      </div>
                    </td>
                    <td>
                      <span className="status-badge active">{c.SITUACAO}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="icon-btn edit-btn" 
                        style={{ marginRight: userRole === 'ADMIN' ? '12px' : '0' }}
                        onClick={() => {
                          setSelectedCollab(c);
                          setEditModalOpen(true);
                        }}
                        title={userRole === 'ADMIN' ? t('collab_tooltip_edit') : t('collab_tooltip_view_photo')}
                        aria-label={userRole === 'ADMIN' ? t('collab_tooltip_edit') : t('collab_tooltip_view_photo')}
                      >
                        <Pencil size={18} color="var(--primary)" />
                      </button>
                      {userRole === 'ADMIN' && (
                        <button 
                          className="icon-btn delete-btn" 
                          onClick={() => handleDelete(c.CADASTRO_ID, c.RAZAO_SOCIAL)}
                          title={t('collab_tooltip_delete')}
                          aria-label={t('collab_tooltip_delete')}
                        >
                          <Trash2 size={18} color="#ff4d4d" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editModalOpen && selectedCollab && (
        <EditCollaboratorModal 
          collaborator={selectedCollab}
          apiBase={API_BASE}
          userRole={userRole}
          onClose={() => {
            setEditModalOpen(false);
            setSelectedCollab(null);
          }}
          onSave={async (newName) => {
            try {
              const res = await fetch(`${API_BASE}/api/collaborators/${selectedCollab.CADASTRO_ID}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName })
              });
              if (res.ok) {
                alert(t('collab_update_success'));
                setEditModalOpen(false);
                setSelectedCollab(null);
                fetchCollaborators();
              } else {
                const err = await res.json();
                alert(t('collab_update_error', { error: err.error }));
              }
            } catch (e) {
              alert(t('collab_update_conn_error'));
            }
          }}
        />
      )}
    </motion.div>
  );
};
