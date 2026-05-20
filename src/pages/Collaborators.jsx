import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { EditCollaboratorModal } from '../components/modals/EditCollaboratorModal';

export const Collaborators = ({ searchTerm, onAdd, refreshTrigger }) => {
  const { API_BASE, user } = useApp();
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
    if (!window.confirm(`Tem certeza que deseja excluir o colaborador ${name}?`)) return;
    
    try {
      const res = await fetch(`${API_BASE}/api/collaborators/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        alert("Colaborador excluído com sucesso!");
        fetchCollaborators();
      } else {
        alert("Erro ao excluir: " + data.error);
      }
    } catch (err) {
      alert("Erro de conexão ao excluir");
    }
  };

  useEffect(() => {
    fetchCollaborators();
  }, [refreshTrigger]);

  const filtered = collaborators.filter(c => 
    c.RAZAO_SOCIAL.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="collaborators-view"
    >
      <div className="action-row">
        <h2>Gestão de Colaboradores</h2>
        {userRole === 'ADMIN' && (
          <button className="primary-btn" onClick={onAdd}>
            <Plus size={18} /> Novo Colaborador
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
                  <th>ID</th>
                  <th>Nome / Razão Social</th>
                  <th>Situação</th>
                  <th style={{ textAlign: 'right' }}>Ação</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.CADASTRO_ID}>
                    <td>#{c.CADASTRO_ID}</td>
                    <td>
                      <div className="user-cell">
                        {c.FOTO ? (
                          <img src={c.FOTO} alt={c.RAZAO_SOCIAL} className="mini-avatar-img" />
                        ) : (
                          <div className="mini-avatar">{c.RAZAO_SOCIAL.charAt(0)}</div>
                        )}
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
                        title={userRole === 'ADMIN' ? "Editar Colaborador" : "Ver Foto"}
                        aria-label={userRole === 'ADMIN' ? "Editar Colaborador" : "Ver Foto"}
                      >
                        <Pencil size={18} color="var(--primary)" />
                      </button>
                      {userRole === 'ADMIN' && (
                        <button 
                          className="icon-btn delete-btn" 
                          onClick={() => handleDelete(c.CADASTRO_ID, c.RAZAO_SOCIAL)}
                          title="Excluir Colaborador"
                          aria-label="Excluir Colaborador"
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
                alert("Colaborador atualizado!");
                setEditModalOpen(false);
                setSelectedCollab(null);
                fetchCollaborators();
              } else {
                const err = await res.json();
                alert("Erro ao atualizar: " + err.error);
              }
            } catch (e) {
              alert("Erro de conexão ao atualizar");
            }
          }}
        />
      )}
    </motion.div>
  );
};
