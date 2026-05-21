import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Coins, 
  Users, 
  Dices, 
  Plus, 
  CheckCircle2, 
  X 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { useApp } from '../contexts/AppContext';
import { StatCard } from '../components/ui/StatCard';
import { getNumericId } from '../utils/helpers';

export const Dashboard = ({ 
  activeTab, 
  cocas, 
  paidCocas, 
  todayWinner, 
  winnerImage, 
  handleDraw, 
  loading,
  displayList,
  chartData,
  paidChartData,
  reasonChartData,
  selectedChartUser,
  setSelectedChartUser,
  selectedChartReason,
  setSelectedChartReason,
  setSelectedPerson,
  handlePay,
  setIsAddingCoca
}) => {
  const { user, t, language } = useApp();
  const filterMode = activeTab === 'dashboard' ? 'A' : 'B';

  return (
    <motion.div 
      key="dashboard"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="dashboard-view"
    >
      <section className="welcome-section">
        <h1>{t('dashboard_welcome', { user: user?.username })}</h1>
        <p>{t('dashboard_desc')}</p>
      </section>

      {/* Stats Grid */}
      <div className="stats-grid">
        {filterMode === 'A' ? (
          <>
            <StatCard 
              title={t('stat_total_pending')} 
              value={cocas.length} 
              sub={t('stat_cocas_in_queue')} 
              icon={<Coins className="text-primary" />}
              trend={t('stat_oracle_base')}
            />
            <StatCard 
              title={t('stat_unique_debtors')} 
              value={new Set((Array.isArray(cocas) ? cocas : []).map(c => c.CADASTRO_ID || c.RAZAO_SOCIAL)).size} 
              sub={t('stat_collaborators')} 
              icon={<Users className="text-blue" />}
              trend={t('stat_grouped')}
            />
            <StatCard 
              title={t('stat_total_value_to_pay')} 
              value={(cocas.length * 13).toLocaleString(language, { style: 'currency', currency: 'BRL' })} 
              sub={t('stat_price_per_coca')} 
              icon={<Coins className="text-red" />}
              trend={t('stat_financial')}
            />
            <StatCard 
              title={t('stat_draw_of_the_day')} 
              value={todayWinner ? todayWinner.split(' ')[0] : (user?.role === 'ADMIN' ? t('stat_draw_action') : t('stat_waiting'))} 
              sub={todayWinner ? todayWinner : (user?.role === 'ADMIN' ? t('stat_click_to_draw') : t('stat_no_draw_today'))} 
              icon={<Dices className="text-green" />}
              trend={todayWinner ? new Date().toLocaleDateString(language) : t('stat_random')}
              onClick={user?.role === 'ADMIN' ? handleDraw : undefined}
              isButton={user?.role === 'ADMIN'}
              winnerImage={winnerImage}
            />
          </>
        ) : (
          <>
            <StatCard 
              title={t('stat_total_cocas_paid')} 
              value={paidCocas.length} 
              sub={t('stat_cocas_settled')} 
              icon={<Coins className="text-primary" />}
              trend={t('stat_history')}
            />
            <StatCard 
              title={t('stat_unique_payers')} 
              value={new Set((Array.isArray(paidCocas) ? paidCocas : []).map(c => c.CADASTRO_ID || c.RAZAO_SOCIAL)).size} 
              sub={t('stat_collaborators')} 
              icon={<Users className="text-blue" />}
              trend={t('stat_history')}
            />
            <StatCard 
              title={t('stat_total_value_paid')} 
              value={(paidCocas.length * 13).toLocaleString(language, { style: 'currency', currency: 'BRL' })} 
              sub={t('stat_price_per_coca')} 
              icon={<Coins className="text-green" />}
              trend={t('stat_financial')}
            />
          </>
        )}
      </div>

      {/* Chart Section */}
      <div className="charts-grid">
        {filterMode === 'A' ? (
          <div 
            className="chart-section glass-card clickable-chart active-chart"
          >
            <div className="chart-header">
              <div className="title-with-badge">
                <h3>{t('chart_pending_title')}</h3>
              </div>
              <p>{t('chart_pending_subtitle')}{selectedChartUser ? ` • ${selectedChartUser.split(' ')[0]}` : ''}</p>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={80} 
                    tick={{ fontSize: 10, fill: '#888' }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ 
                      background: '#1a1a1a', 
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#fff'
                    }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(value) => [value, t('chart_pending_tooltip')]}
                  />
                  <Bar 
                    dataKey="count" 
                    radius={[0, 4, 4, 0]}
                    onClick={(data) => {
                      const fullName = data.payload ? data.payload.fullName : data.fullName;
                      setSelectedChartUser(prev => prev === fullName ? null : fullName);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-pending-${index}`} 
                        fill={`hsl(${index * 45}, 70%, 50%)`}
                        opacity={selectedChartUser && selectedChartUser !== entry.fullName ? 0.35 : 1}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <>
            <div 
              className="chart-section glass-card clickable-chart active-chart"
            >
              <div className="chart-header">
                <div className="title-with-badge">
                  <h3>{t('chart_paid_title')}</h3>
                </div>
                <p>{t('chart_paid_subtitle')}{selectedChartUser ? ` • ${selectedChartUser.split(' ')[0]}` : ''}</p>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={paidChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                      onClick={(data, index, e) => {
                        e.stopPropagation();
                        setSelectedChartUser(prev => prev === data.fullName ? null : data.fullName);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      {paidChartData.map((entry, index) => (
                        <Cell 
                          key={`cell-paid-${index}`} 
                          fill={`hsl(${index * 45 + 160}, 60%, 45%)`}
                          opacity={selectedChartUser && selectedChartUser !== entry.fullName ? 0.35 : 1}
                        />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        background: '#1a1a1a', 
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '11px',
                        color: '#fff'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-section glass-card clickable-chart active-chart">
              <div className="chart-header">
                <div className="title-with-badge">
                  <h3>{t('chart_reasons_title')}</h3>
                </div>
                <p>{t('chart_reasons_subtitle')}{selectedChartReason ? ` • ${selectedChartReason}` : ''}</p>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={reasonChartData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      width={100} 
                      tick={{ fontSize: 10, fill: '#888' }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      contentStyle={{ 
                        background: '#1a1a1a', 
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '11px',
                        color: '#fff'
                      }}
                      itemStyle={{ color: '#fff' }}
                      formatter={(value) => [value, t('chart_reasons_tooltip')]}
                    />
                    <Bar 
                      dataKey="count" 
                      radius={[0, 4, 4, 0]}
                      onClick={(data) => {
                        const reasonName = data.payload ? data.payload.name : data.name;
                        setSelectedChartReason(prev => prev === reasonName ? null : reasonName);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      {reasonChartData.map((entry, index) => (
                        <Cell 
                          key={`cell-reason-${index}`} 
                          fill={`hsl(${index * 40 + 200}, 70%, 50%)`} 
                          opacity={selectedChartReason && selectedChartReason !== entry.name ? 0.35 : 1}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Action Row */}
      <div className="action-row">
        <div className="action-title-group">
          <h2>{filterMode === 'A' ? t('list_title_pending') : t('list_title_history')}</h2>
          {selectedChartUser && (
            <button className="filter-chip" onClick={() => setSelectedChartUser(null)}>
              <span>{selectedChartUser.split(' ')[0]}</span>
              <X size={12} />
            </button>
          )}
          {selectedChartReason && (
            <button className="filter-chip" onClick={() => setSelectedChartReason(null)}>
              <span>{selectedChartReason}</span>
              <X size={12} />
            </button>
          )}
        </div>
        <div className="buttons-group">
          {filterMode === 'A' && (
            <button className="secondary-btn" onClick={handleDraw}>
              <Dices size={18} /> {t('btn_draw_name')}
            </button>
          )}
          {user?.role === 'ADMIN' && filterMode === 'A' && (
            <button className="primary-btn" onClick={() => setIsAddingCoca(true)}>
              <Plus size={18} /> {t('btn_new_record')}
            </button>
          )}
        </div>
      </div>

      {/* Queue Table */}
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
                  <th>{t('col_collaborator')}</th>
                  <th>{filterMode === 'A' ? t('col_reason_pending') : t('col_reason_history')}</th>
                  <th>{filterMode === 'A' ? t('col_doc_id') : t('col_payment_date')}</th>
                  {user?.role === 'ADMIN' && filterMode === 'A' && <th>{t('col_action')}</th>}
                  <th className="actions-header">{filterMode === 'A' ? t('col_history') : t('col_status')}</th>
                </tr>
              </thead>
              <tbody>
                {displayList.map((item) => (
                  <tr key={`${item.main.RAZAO_SOCIAL}-${item.main.DOCUMENTO_ID}-${Math.random()}`}>
                    <td>
                      <div 
                        className="user-cell clickable-name" 
                        onClick={() => setSelectedPerson(item)}
                        title={t('tooltip_full_history')}
                      >
                        {item.main.FOTO ? (
                          <img src={item.main.FOTO} alt={item.main.RAZAO_SOCIAL} className="mini-avatar-img" />
                        ) : (
                          <div className="mini-avatar">{item.main.RAZAO_SOCIAL.charAt(0)}</div>
                        )}
                        {item.main.RAZAO_SOCIAL}
                      </div>
                    </td>
                    <td className="reason-cell">{item.main.OBSERVACAO_03 || 'N/A'}</td>
                    <td>
                      {filterMode === 'A' ? (
                        `#${item.main.DOCUMENTO_ID}`
                      ) : (
                        new Date(item.main.DT_RECEBIMENTO || Date.now()).toLocaleDateString(language)
                      )}
                    </td>
                    {user?.role === 'ADMIN' && filterMode === 'A' && (
                      <td>
                        {item.count === 1 ? (
                          <button 
                            className="pay-badge-btn"
                            onClick={() => {
                              handlePay(item.main.DOCUMENTO_ID, item.main.RAZAO_SOCIAL);
                            }}
                          >
                            {t('btn_pay_coca')}
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>-</span>
                        )}
                      </td>
                    )}
                    <td className="actions-cell">
                      <div className="actions-wrapper">
                        {item.count > 1 ? (
                          <button 
                            className="plus-count-btn"
                            onClick={() => setSelectedPerson(item)}
                            title={t('tooltip_all_cocas')}
                          >
                            <span>+{item.count - 1}</span>
                          </button>
                        ) : (
                          filterMode === 'A' ? (
                            <div className="single-badge"><CheckCircle2 size={16} /></div>
                          ) : (
                            <div className="status-badge paid">{t('badge_paid')}</div>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
};
