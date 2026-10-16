import React, { memo } from 'react';

export const StatCard = memo(({ title, value, sub, icon, trend, onClick, isButton, winnerImage, tone }) => (
  <div
    className={`stat-card glass-card ${tone ? `tone-${tone}` : ''} ${isButton ? 'clickable-stat' : ''}`}
    onClick={onClick}
    onKeyDown={isButton ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick?.() : undefined}
    role={isButton ? 'button' : undefined}
    tabIndex={isButton ? 0 : undefined}
  >
    <div className="stat-icon">{icon}</div>
    <div className="stat-main-content">
      <div className="stat-info">
        <span className="stat-title">{title}</span>
        <h2 className="stat-value">{value}</h2>
        <p className="stat-sub">{sub}</p>
      </div>
      {winnerImage && (
        <div className="stat-winner-img">
          <img src={winnerImage} alt="Vencedor" decoding="async" />
        </div>
      )}
    </div>
    {!winnerImage && <div className="stat-trend">{trend}</div>}
  </div>
));
