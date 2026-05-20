import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronsRight, 
  ChevronsLeft, 
  Hourglass, 
  CheckCircle2, 
  Users, 
  CupSoda, 
  Settings, 
  X, 
  Search, 
  Bell 
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { NavItem } from '../components/ui/NavItem';
import defaultLogo from '../assets/logo.png';

export const MainLayout = ({ children, activeTab, setActiveTab, onOpenSettings, onOpenLogout, showSearch = true, searchTerm, setSearchTerm }) => {
  const { user, API_BASE } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentLogo, setCurrentLogo] = useState(defaultLogo);

  useEffect(() => {
    fetch(`${API_BASE}/api/logo`)
      .then(res => res.json())
      .then(data => {
        if (data.found) setCurrentLogo(data.url);
      })
      .catch(() => {});
  }, [API_BASE]);

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-toggle-wrap">
          <button 
            className="sidebar-toggle-btn"
            onClick={() => setSidebarCollapsed(prev => !prev)}
            title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            {sidebarCollapsed ? <ChevronsRight size={20} /> : <ChevronsLeft size={20} />}
          </button>
        </div>

        <div className="sidebar-header">
          <div className="logo-container">
            <img src={currentLogo} alt="Siac Logo" className="company-logo" />
            {!sidebarCollapsed && (
              <div className="logo-text">
                <span className="brand-name">Coca</span>
                <span className="brand-status">Dynamics</span>
              </div>
            )}
          </div>
        </div>

        <nav className="nav-menu">
          <NavItem 
            icon={<Hourglass size={20} />} 
            label="Cocas a Pagar" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            collapsed={sidebarCollapsed}
          />
          <NavItem 
            icon={<CheckCircle2 size={20} />} 
            label="Cocas Pagas" 
            active={activeTab === 'queue'} 
            onClick={() => setActiveTab('queue')}
            collapsed={sidebarCollapsed}
          />
          <NavItem 
            icon={<Users size={20} />} 
            label="Colaboradores" 
            active={activeTab === 'users'} 
            onClick={() => setActiveTab('users')}
            collapsed={sidebarCollapsed}
          />
          {user?.role === 'ADMIN' && (
            <NavItem 
              icon={<CupSoda size={20} />} 
              label="Refis" 
              active={activeTab === 'refis'} 
              onClick={() => setActiveTab('refis')}
              collapsed={sidebarCollapsed}
            />
          )}
        </nav>

        <div className="sidebar-footer">
          <NavItem 
            icon={<Settings size={20} />} 
            label="Configurações" 
            onClick={onOpenSettings}
            collapsed={sidebarCollapsed}
          />
          <NavItem 
            icon={<X size={20} />}
            label="Sair"
            onClick={onOpenLogout}
            collapsed={sidebarCollapsed}
            className="logout-btn"
          />
        </div>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div className="search-bar" style={{ visibility: showSearch ? 'visible' : 'hidden' }}>
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Pesquisar..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Buscar colaborador"
            />
          </div>
          
          <div className="header-actions">
            <button className="icon-btn" aria-label="Notificações"><Bell size={20} /></button>
            <div className="user-profile">
              <div className="avatar">{user?.username.charAt(0).toUpperCase()}</div>
              <div className="user-info">
                <span className="user-name">{user?.username}</span>
                <span className="user-role">{user?.role}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="content-scroll">
          {children}
        </div>
      </main>
    </div>
  );
};
