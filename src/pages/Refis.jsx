import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Dices, CheckCircle2, PlusCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const Refis = ({ cocas, fetchCocas }) => {
  const { API_BASE, t } = useApp();
  const [collaborators, setCollaborators] = useState([]);
  const [checkedCollaborators, setCheckedCollaborators] = useState({});
  const [drawCount, setDrawCount] = useState(3);
  const [reason, setReason] = useState('Sorteio Múltiplo Refis');
  const [isDrawing, setIsDrawing] = useState(false);
  const [shufflingNames, setShufflingNames] = useState([]);
  const [winners, setWinners] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [onlyWithOpenCocas, setOnlyWithOpenCocas] = useState(false);
  const [operationMode, setOperationMode] = useState('pay'); // 'pay' (baixa) or 'register' (cadastro)

  // Fetch all active normal collaborators on mount
  useEffect(() => {
    fetch(`${API_BASE}/api/collaborators`)
      .then(res => res.json())
      .then(data => {
        setCollaborators(data || []);
        // Check everyone by default
        const checks = {};
        (data || []).forEach(c => {
          checks[c.CADASTRO_ID] = true;
        });
        setCheckedCollaborators(checks);
      })
      .catch(err => console.error("Erro ao carregar colaboradores:", err));
  }, [API_BASE]);

  const handleToggleCheck = (id) => {
    setCheckedCollaborators(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Set of CADASTRO_IDs and RAZAO_SOCIALs that have pending cocas
  const devedoresIds = new Set();
  const devedoresNames = new Set();

  (Array.isArray(cocas) ? cocas : []).forEach(c => {
    if (c.CADASTRO_ID) {
      devedoresIds.add(String(c.CADASTRO_ID).trim());
    }
    if (c.RAZAO_SOCIAL) {
      devedoresNames.add(String(c.RAZAO_SOCIAL).trim().toLowerCase());
    }
  });

  // Filtered collaborators list shown in the sidebar
  const displayedCollaborators = collaborators.filter(c => {
    if (onlyWithOpenCocas) {
      const matchId = c.CADASTRO_ID && devedoresIds.has(String(c.CADASTRO_ID).trim());
      const matchName = c.RAZAO_SOCIAL && devedoresNames.has(String(c.RAZAO_SOCIAL).trim().toLowerCase());
      return matchId || matchName;
    }
    return true;
  });

  const handleSelectAll = (val) => {
    const checks = { ...checkedCollaborators };
    displayedCollaborators.forEach(c => {
      checks[c.CADASTRO_ID] = val;
    });
    setCheckedCollaborators(checks);
  };

  // Run the simultaneous draw raffle
  const handleStartDraw = () => {
    const pool = displayedCollaborators.filter(c => checkedCollaborators[c.CADASTRO_ID]);
    
    if (pool.length === 0) {
      alert(t('refis_alert_select_one'));
      return;
    }
    
    if (drawCount > pool.length) {
      alert(t('refis_alert_draw_count_error', { drawCount, poolCount: pool.length }));
      return;
    }

    setIsDrawing(true);
    setWinners([]);
    setSaveSuccess(false);

    // Dynamic shuffle animation
    let duration = 2000; // 2 seconds
    let intervalTime = 60; // every 60ms
    let elapsed = 0;

    const shuffleInterval = setInterval(() => {
      const tempNames = [];
      for (let i = 0; i < drawCount; i++) {
        const randCollab = pool[Math.floor(Math.random() * pool.length)];
        tempNames.push(randCollab.RAZAO_SOCIAL);
      }
      setShufflingNames(tempNames);
      elapsed += intervalTime;

      if (elapsed >= duration) {
        clearInterval(shuffleInterval);

        // Select exact unique winners
        const selectedWinners = [];
        const poolCopy = [...pool];

        for (let i = 0; i < drawCount; i++) {
          const randomIndex = Math.floor(Math.random() * poolCopy.length);
          const winner = poolCopy.splice(randomIndex, 1)[0];
          selectedWinners.push(winner);
        }

        setWinners(selectedWinners);
        setIsDrawing(false);
      }
    }, intervalTime);
  };

  // Settle or Register drawn cocas in the Oracle database
  const handleSaveToOracle = async () => {
    if (winners.length === 0) return;
    setSaving(true);

    try {
      if (operationMode === 'pay') {
        const pendingCocas = Array.isArray(cocas) ? cocas : [];
        let settledCount = 0;

        // Settle one coca per winner
        for (let i = 0; i < winners.length; i++) {
          const winner = winners[i];
          
          // Find the first open coca for this winner
          const targetCoca = pendingCocas.find(c => {
            const matchId = c.CADASTRO_ID && String(c.CADASTRO_ID).trim() === String(winner.CADASTRO_ID).trim();
            const matchName = c.RAZAO_SOCIAL && String(c.RAZAO_SOCIAL).trim().toLowerCase() === String(winner.RAZAO_SOCIAL).trim().toLowerCase();
            return matchId || matchName;
          });

          if (targetCoca && targetCoca.DOCUMENTO_ID) {
            // Trigger PUT /api/cocas/pay/:id to settle it
            const res = await fetch(`${API_BASE}/api/cocas/pay/${targetCoca.DOCUMENTO_ID}`, {
              method: 'PUT'
            });
            if (res.ok) {
              settledCount++;
            }
          }
        }
      } else {
        // Mode 'register': Add a new coca for each drawn winner
        const idRes = await fetch(`${API_BASE}/api/next-id`);
        const idData = await idRes.json();
        const currentNextId = idData.nextId;

        const prefix = 'COCA';
        const numPart = parseInt(currentNextId.replace(prefix, '')) || 1;

        for (let i = 0; i < winners.length; i++) {
          const nextId = `${prefix}${numPart + i}`;
          await fetch(`${API_BASE}/api/cocas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              docId: nextId,
              cadastroId: winners[i].CADASTRO_ID,
              reason: reason
            })
          });
        }
      }

      setSaveSuccess(true);
      
      if (typeof fetchCocas === 'function') {
        fetchCocas();
      }

      setTimeout(() => {
        setWinners([]);
        setSaveSuccess(false);
      }, 3000);
    } catch (err) {
      console.error("Erro ao processar ação no Oracle:", err);
      alert(t('refis_save_oracle_error'));
    } finally {
      setSaving(false);
    }
  };

  const activePoolCount = displayedCollaborators.filter(c => checkedCollaborators[c.CADASTRO_ID]).length;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="dashboard-view"
    >
      <section className="welcome-section">
        <h1>{t('refis_title')}</h1>
        <p>{t('refis_subtitle')}</p>
      </section>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
        
        {/* Draw Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Raffle Controls */}
          <div className="queue-container glass-card" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Dices className="text-primary" /> {t('refis_card_config_title')}
            </h3>

            {/* Operation Mode Selector */}
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {t('refis_purpose')}
              </label>
              <div style={{ display: 'flex', gap: '8px', background: 'var(--glass)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <button 
                  type="button" 
                  onClick={() => {
                    setOperationMode('pay');
                    setOnlyWithOpenCocas(true);
                  }}
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    borderRadius: '6px',
                    border: 'none',
                    background: operationMode === 'pay' ? 'linear-gradient(135deg, var(--primary) 0%, #cc0000 100%)' : 'transparent',
                    color: operationMode === 'pay' ? 'white' : 'var(--text-main)',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <CheckCircle2 size={16} />
                  {t('refis_mode_pay')}
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setOperationMode('register');
                    setOnlyWithOpenCocas(false);
                  }}
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    borderRadius: '6px',
                    border: 'none',
                    background: operationMode === 'register' ? 'linear-gradient(135deg, var(--primary) 0%, #cc0000 100%)' : 'transparent',
                    color: operationMode === 'register' ? 'white' : 'var(--text-main)',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <PlusCircle size={16} />
                  {t('refis_mode_register')}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label>{t('refis_quantity_label')}</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                  <input 
                    type="range" 
                    min="1" 
                    max="10" 
                    value={drawCount} 
                    onChange={(e) => setDrawCount(parseInt(e.target.value))}
                    style={{ flex: 1, accentColor: 'var(--primary)' }}
                  />
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', width: '32px', textAlign: 'center' }}>
                    {drawCount}
                  </span>
                </div>
              </div>

              <div className="form-group">
                {operationMode === 'register' ? (
                  <>
                    <label>{t('refis_reason_label')}</label>
                    <input 
                      type="text" 
                      value={reason} 
                      onChange={(e) => setReason(e.target.value)} 
                      placeholder={t('refis_reason_placeholder')}
                      className="form-select"
                      style={{ width: '100%', marginTop: '6px', height: '40px', padding: '0 12px', background: 'var(--glass)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-main)' }}
                    />
                  </>
                ) : (
                  <>
                    <label>{t('refis_info_label')}</label>
                    <div style={{ marginTop: '6px', height: '40px', display: 'flex', alignItems: 'center', padding: '0 12px', background: 'rgba(74, 222, 128, 0.05)', border: '1px dashed #4ade80', borderRadius: '8px', color: '#4ade80', fontSize: '0.8rem', fontWeight: '500' }}>
                      {t('refis_info_body')}
                    </div>
                  </>
                )}
              </div>
            </div>

            <button 
              className="primary-btn" 
              onClick={handleStartDraw}
              disabled={isDrawing}
              style={{ width: '100%', marginTop: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', height: '44px', fontSize: '1.05rem' }}
            >
              <Dices size={20} /> {isDrawing ? t('refis_btn_shuffling') : t('refis_btn_start')}
            </button>
          </div>

          {/* Animation and Results Slot Cards */}
          {(isDrawing || winners.length > 0) && (
            <div className="queue-container glass-card" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '20px', color: 'var(--text-main)' }}>
                {isDrawing ? t('refis_shuffling_header') : t('refis_results_header')}
              </h3>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center' }}>
                {isDrawing ? (
                  shufflingNames.map((name, idx) => (
                    <motion.div 
                      key={idx}
                      animate={{ scale: [1, 1.05, 1], rotate: [0, 2, -2, 0] }}
                      transition={{ repeat: Infinity, duration: 0.2 }}
                      style={{
                        background: 'linear-gradient(135deg, rgba(244, 0, 0, 0.1) 0%, rgba(244, 0, 0, 0.05) 100%)',
                        border: '2px dashed var(--primary)',
                        borderRadius: '12px',
                        width: '200px',
                        height: '100px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '12px',
                        color: 'var(--text-main)',
                        fontWeight: 'bold',
                        textAlign: 'center'
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>{t('refis_slot')} #{idx + 1}</span>
                      <span style={{ fontSize: '1rem' }}>{name}</span>
                    </motion.div>
                  ))
                ) : (
                  winners.map((winner, idx) => (
                    <motion.div 
                      key={winner.CADASTRO_ID}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: idx * 0.15, type: 'spring', stiffness: 200 }}
                      style={{
                        background: 'linear-gradient(135deg, rgba(244, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.4) 100%)',
                        border: '2px solid var(--primary)',
                        boxShadow: 'var(--accent-glow)',
                        borderRadius: '12px',
                        width: '200px',
                        height: '110px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '12px',
                        color: '#ffffff',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        position: 'relative'
                      }}
                    >
                      <span style={{ position: 'absolute', top: '8px', left: '8px', background: 'var(--primary)', color: 'white', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px' }}>
                        #{idx + 1}
                      </span>
                      <div className="mini-avatar" style={{ marginBottom: '8px', background: 'var(--primary)', color: 'white' }}>
                        {winner.RAZAO_SOCIAL.charAt(0)}
                      </div>
                      <span style={{ fontSize: '0.95rem' }}>{winner.RAZAO_SOCIAL}</span>
                    </motion.div>
                  ))
                )}
              </div>

              {!isDrawing && winners.length > 0 && (
                <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                  {saveSuccess ? (
                    <div style={{ color: '#4ade80', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      🎉 {operationMode === 'pay' ? t('refis_success_pay') : t('refis_success_register')}
                    </div>
                  ) : (
                    <button 
                      className="primary-btn" 
                      onClick={handleSaveToOracle}
                      disabled={saving}
                      style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', padding: '10px 24px', borderRadius: '8px', fontWeight: '600' }}
                    >
                      {saving 
                        ? (operationMode === 'pay' ? t('refis_saving_pay') : t('refis_saving_register')) 
                        : (operationMode === 'pay' ? t('refis_action_pay') : t('refis_action_register'))}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Pool Select */}
        <div className="queue-container glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)' }}>
          <h3 style={{ fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{t('refis_filters_title')}</span>
            <small style={{ color: 'var(--text-muted)' }}>{t('refis_selected_count', { count: activePoolCount })}</small>
          </h3>

          {/* Toggle switch for Open Cocas */}
          <div 
            style={{ marginBottom: '16px', padding: '10px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
            onClick={() => setOnlyWithOpenCocas(!onlyWithOpenCocas)}
          >
            <input 
              type="checkbox" 
              checked={onlyWithOpenCocas} 
              readOnly
              style={{ accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
            <span 
              style={{ color: 'var(--text-main)', fontWeight: '500', cursor: 'pointer', fontSize: '0.85rem', flex: 1, userSelect: 'none' }}
            >
              {t('refis_filter_open_cocas')}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button className="secondary-btn" style={{ padding: '4px 10px', fontSize: '0.75rem', flex: 1 }} onClick={() => handleSelectAll(true)}>{t('refis_filter_all')}</button>
            <button className="secondary-btn" style={{ padding: '4px 10px', fontSize: '0.75rem', flex: 1 }} onClick={() => handleSelectAll(false)}>{t('refis_filter_none')}</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }}>
            {displayedCollaborators.map(c => (
              <label 
                key={c.CADASTRO_ID} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px', 
                  padding: '8px 12px', 
                  background: checkedCollaborators[c.CADASTRO_ID] ? 'rgba(244, 0, 0, 0.05)' : 'transparent', 
                  border: checkedCollaborators[c.CADASTRO_ID] ? '1px solid rgba(244,0,0,0.2)' : '1px solid var(--border)',
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  transition: 'all 0.2s ease'
                }}
              >
                <input 
                  type="checkbox" 
                  checked={!!checkedCollaborators[c.CADASTRO_ID]} 
                  onChange={() => handleToggleCheck(c.CADASTRO_ID)}
                  style={{ accentColor: 'var(--primary)' }}
                />
                <span style={{ color: checkedCollaborators[c.CADASTRO_ID] ? 'var(--text-main)' : 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.RAZAO_SOCIAL}
                </span>
              </label>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
};
