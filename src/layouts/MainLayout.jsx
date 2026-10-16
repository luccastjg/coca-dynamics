import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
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
  Bell,
  Trash2
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { NavItem } from '../components/ui/NavItem';
import { photoUrl } from '../utils/helpers';
import defaultLogo from '../assets/logo.png';

const formatDrawDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr;
};

const bellVariants = {
  animate: {
    rotate: [0, -10, 10, -10, 10, -5, 5, -2, 2, 0],
    transition: {
      duration: 0.8,
      repeat: Infinity,
      repeatDelay: 1.5,
    }
  },
  idle: {
    rotate: 0
  }
};

// A foto vem direto da URL cacheada pelo navegador (sem fetch + base64 por item).
const NotificationItem = memo(({ draw, API_BASE, t }) => {
  const [failed, setFailed] = useState(false);
  const src = photoUrl(API_BASE, draw.winnerCadastroId);
  const initials = draw.winnerName ? draw.winnerName.charAt(0).toUpperCase() : '?';

  return (
    <div className="notification-item">
      <div className="notification-avatar-container">
        <div className="notification-avatar">
          {src && !failed ? (
            <img src={src} alt={draw.winnerName} loading="lazy" decoding="async" onError={() => setFailed(true)} />
          ) : (
            initials
          )}
        </div>
      </div>
      <div className="notification-details">
        <div className="notification-winner">{draw.winnerName}</div>
        <div className="notification-date">
          {t('notification_draw_on')} {formatDrawDate(draw.date)}
        </div>
      </div>
    </div>
  );
});

export const MainLayout = ({ children, activeTab, setActiveTab, onOpenSettings, onOpenLogout, showSearch = true, searchTerm, setSearchTerm, onClearHistory }) => {
  const { user, API_BASE, t } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentLogo, setCurrentLogo] = useState(defaultLogo);
  
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const dropdownRef = useRef(null);

  const isOpenRef = useRef(false);
  isOpenRef.current = isOpen;

  const fetchDraws = useCallback(() => {
    if (document.hidden) return;
    fetch(`${API_BASE}/api/draws-history`)
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        // Só atualiza o estado se algo mudou (evita re-render a cada 5s)
        setNotifications(prev =>
          prev.length === data.length && prev[0]?.id === data[0]?.id ? prev : data
        );
        if (data.length > 0) {
          const lastReadId = localStorage.getItem('coca_last_read_draw_id');
          if (data[0].id !== lastReadId) {
            if (isOpenRef.current) {
              localStorage.setItem('coca_last_read_draw_id', data[0].id);
              setHasUnread(false);
            } else {
              setHasUnread(true);
            }
          } else {
            setHasUnread(false);
          }
        } else {
          setHasUnread(false);
        }
      })
      .catch(err => console.error("Error fetching draws history:", err));
  }, [API_BASE]);

  const handleClearHistory = () => {
    fetch(`${API_BASE}/api/draws-history`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setNotifications([]);
          setHasUnread(false);
          localStorage.removeItem('coca_last_read_draw_id');
          if (onClearHistory) {
            onClearHistory();
          }
        }
      })
      .catch(err => console.error("Error clearing draws history:", err));
  };

  useEffect(() => {
    fetch(`${API_BASE}/api/logo`)
      .then(res => res.json())
      .then(data => {
        if (data.found) setCurrentLogo(data.url);
      })
      .catch(() => {});
  }, [API_BASE]);

  useEffect(() => {
    fetchDraws();
    const interval = setInterval(fetchDraws, 5000);
    document.addEventListener('visibilitychange', fetchDraws);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', fetchDraws);
    };
  }, [fetchDraws]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    setIsOpen(prev => {
      const nextState = !prev;
      if (nextState && notifications.length > 0) {
        localStorage.setItem('coca_last_read_draw_id', notifications[0].id);
        setHasUnread(false);
      }
      return nextState;
    });
  };

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-toggle-wrap">
          <button 
            className="sidebar-toggle-btn"
            onClick={() => setSidebarCollapsed(prev => !prev)}
            title={sidebarCollapsed ? t('expand_menu') : t('collapse_menu')}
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
            label={t('nav_cocas_to_pay')} 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            collapsed={sidebarCollapsed}
          />
          <NavItem 
            icon={<CheckCircle2 size={20} />} 
            label={t('nav_cocas_paid')} 
            active={activeTab === 'queue'} 
            onClick={() => setActiveTab('queue')}
            collapsed={sidebarCollapsed}
          />
          <NavItem 
            icon={<Users size={20} />} 
            label={t('nav_collaborators')} 
            active={activeTab === 'users'} 
            onClick={() => setActiveTab('users')}
            collapsed={sidebarCollapsed}
          />
          {user?.role === 'ADMIN' && (
            <NavItem 
              icon={<CupSoda size={20} />} 
              label={t('nav_refis')} 
              active={activeTab === 'refis'} 
              onClick={() => setActiveTab('refis')}
              collapsed={sidebarCollapsed}
            />
          )}
        </nav>

        <div className="sidebar-footer">
          <NavItem 
            icon={<Settings size={20} />} 
            label={t('nav_settings')} 
            onClick={onOpenSettings}
            collapsed={sidebarCollapsed}
          />
          <NavItem 
            icon={<X size={20} />}
            label={t('nav_logout')}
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
              placeholder={t('search_placeholder')} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label={t('search_aria')}
            />
          </div>
          
          <div className="header-actions">
            <div className="notification-wrapper" ref={dropdownRef}>
              <button 
                className="icon-btn" 
                aria-label={t('notifications_aria')}
                onClick={toggleDropdown}
              >
                <motion.div
                  variants={bellVariants}
                  animate={hasUnread ? "animate" : "idle"}
                  style={{ display: 'inline-block', position: 'relative' }}
                >
                  <Bell size={20} />
                </motion.div>
                {hasUnread && <span className="notification-badge" />}
              </button>

              {isOpen && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h3>{t('notification_title')}</h3>
                    {user?.role === 'ADMIN' && notifications.length > 0 && (
                      <button 
                        onClick={handleClearHistory} 
                        className="clear-history-btn" 
                        title={t('notification_clear')}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <div className="notification-list">
                    {notifications.length > 0 ? (
                      notifications.map(draw => (
                        <NotificationItem 
                          key={draw.id} 
                          draw={draw} 
                          API_BASE={API_BASE} 
                          t={t} 
                        />
                      ))
                    ) : (
                      <div className="notification-empty">
                        <CupSoda size={32} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
                        <span>{t('notification_empty')}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="user-profile">
              <div className="avatar">{user?.username.charAt(0).toUpperCase()}</div>
              <div className="user-info">
                <span className="user-name">{user?.username}</span>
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
