import React from 'react';

export const StatCard = ({ title, value, sub, icon, trend, onClick, isButton, winnerImage }) => (
  <div className={`stat-card glass-card ${isButton ? 'clickable-stat' : ''}`} onClick={onClick} style={{ cursor: isButton ? 'pointer' : 'default' }}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-main-content">
      <div className="stat-info">
        <span className="stat-title">{title}</span>
        <h2 className="stat-value">{value}</h2>
        <p className="stat-sub">{sub}</p>
      </div>
      {winnerImage && (
        <div className="stat-winner-img">
          <img src={winnerImage} alt="Vencedor" />
        </div>
      )}
    </div>
    {!winnerImage && <div className="stat-trend">{trend}</div>}
  </div>
);
