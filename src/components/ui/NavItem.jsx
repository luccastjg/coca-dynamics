import React from 'react';
import { motion } from 'framer-motion';

export const NavItem = ({ icon, label, active, onClick, collapsed, className }) => (
  <button 
    className={`nav-item ${active ? 'active' : ''} ${className || ''}`} 
    onClick={onClick}
    title={collapsed ? label : ''}
    aria-label={collapsed ? label : undefined}
  >
    {icon}
    {!collapsed && <span>{label}</span>}
    {active && <motion.div layoutId="nav-glow" className="nav-glow" />}
  </button>
);
