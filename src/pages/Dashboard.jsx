import React, { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Coins, 
  Users, 
  Dices, 
  Plus, 
  CheckCircle2, 
  Inbox,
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
import { Avatar } from '../components/ui/Avatar';
import { COCA_PRICE, formatBRL } from '../utils/constants';
import { resolvePhoto } from '../utils/helpers';

const TOOLTIP_STYLE = {
  background: '#1a1a1a',
  border: '1px solid var(--border)',
  borderRadius: '10px',
  fontSize: '11px',
  color: '#fff',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
};
const TOOLTIP_CURSOR = { fill: 'rgba(255,255,255,0.05)' };
const TOOLTIP_ITEM = { color: '#fff' };
const AXIS_TICK = { fontSize: 10, fill: '#888' };
const PENDING_MARGIN = { left: 10, right: 30 };
const BAR_RADIUS = [0, 6, 6, 0];
const POINTER = { cursor: 'pointer' };

const countUnique = (list) => {
  const set = new Set();
  for (const c of list) set.add(c.CADASTRO_ID || c.RAZAO_SOCIAL);
  return set.size;
};

// Linha da tabela isolada e memoizada: só renderiza de novo se os dados dela mudarem.
const QueueRow = memo(({ item, filterMode, isAdmin, apiBase, dateFmt, t, onSelect, onPay }) => {
  const { main, count } = item;
  return (
    <tr>
      <td>
        <div 
          className="user-cell clickable-name" 
          onClick={() => onSelect(item)}
          title={t('tooltip_full_history')}
        >
          <Avatar name={main.RAZAO_SOCIAL} src={resolvePhoto(apiBase, main.FOTO)} />
          {main.RAZAO_SOCIAL}
        </div>
      </td>
      <td className="reason-cell" title={main.OBSERVACAO_03 || undefined}>{main.OBSERVACAO_03 || 'N/A'}</td>
      <td className="mono-cell">
        {filterMode === 'A'
          ? `#${main.DOCUMENTO_ID}`
          : dateFmt.format(new Date(main.DT_RECEBIMENTO || Date.now()))}
      </td>
      {isAdmin && filterMode === 'A' && (
        <td>
          {count === 1 ? (
            <button 
              className="pay-badge-btn"
              onClick={() => onPay(main.DOCUMENTO_ID, main.RAZAO_SOCIAL)}
            >
              {t('btn_pay_coca')}
            </button>
          ) : (
            <span className="muted-dash">-</span>
          )}
        </td>
      )}
      <td className="actions-cell">
        <div className="actions-wrapper">
          {count > 1 ? (
            <button 
              className="plus-count-btn"
              onClick={() => onSelect(item)}
              title={t('tooltip_all_cocas')}
            >
              <span>+{count - 1}</span>
            </button>
          ) : filterMode === 'A' ? (
            <div className="single-badge"><CheckCircle2 size={16} /></div>
          ) : (
            <div className="status-badge paid">{t('badge_paid')}</div>
          )}
        </div>
      </td>
    </tr>
  );
});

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
  const { user, t, language, API_BASE } = useApp();
  const filterMode = activeTab === 'dashboard' ? 'A' : 'B';
  const isAdmin = user?.role === 'ADMIN';

  const dateFmt = useMemo(() => new Intl.DateTimeFormat(language), [language]);
  const uniquePending = useMemo(() => countUnique(cocas), [cocas]);
  const uniquePaid = useMemo(() => countUnique(paidCocas), [paidCocas]);
  const totalPending = formatBRL(cocas.length * COCA_PRICE, language);
  const totalPaid = formatBRL(paidCocas.length * COCA_PRICE, language);

  return (
    <motion.div 
      key="dashboard"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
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
              tone="red"
              title={t('stat_total_pending')} 
              value={cocas.length} 
              sub={t('stat_cocas_in_queue')} 
              icon={<Coins className="text-primary" />}
              trend={t('stat_oracle_base')}
            />
            <StatCard 
              tone="blue"
              title={t('stat_unique_debtors')} 
              value={uniquePending} 
              sub={t('stat_collaborators')} 
              icon={<Users className="text-blue" />}
              trend={t('stat_grouped')}
            />
            <StatCard 
              tone="red"
              title={t('stat_total_value_to_pay')} 
              value={totalPending} 
              sub={t('stat_price_per_coca')} 
              icon={<Coins className="text-red" />}
              trend={t('stat_financial')}
            />
            <StatCard 
              tone="green"
              title={t('stat_draw_of_the_day')} 
              value={todayWinner ? todayWinner.split(' ')[0] : (isAdmin ? t('stat_draw_action') : t('stat_waiting'))} 
              sub={todayWinner ? todayWinner : (isAdmin ? t('stat_click_to_draw') : t('stat_no_draw_today'))} 
              icon={<Dices className="text-green" />}
              trend={todayWinner ? dateFmt.format(new Date()) : t('stat_random')}
              onClick={isAdmin ? handleDraw : undefined}
              isButton={isAdmin}
              winnerImage={winnerImage}
            />
          </>
        ) : (
          <>
            <StatCard 
              tone="red"
              title={t('stat_total_cocas_paid')} 
              value={paidCocas.length} 
              sub={t('stat_cocas_settled')} 
              icon={<Coins className="text-primary" />}
              trend={t('stat_history')}
            />
            <StatCard 
              tone="blue"
              title={t('stat_unique_payers')} 
              value={uniquePaid} 
              sub={t('stat_collaborators')} 
              icon={<Users className="text-blue" />}
              trend={t('stat_history')}
            />
            <StatCard 
              tone="green"
              title={t('stat_total_value_paid')} 
              value={totalPaid} 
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
          <div className="chart-section glass-card clickable-chart active-chart">
            <div className="chart-header">
              <div className="title-with-badge">
                <h3>{t('chart_pending_title')}</h3>
              </div>
              <p>{t('chart_pending_subtitle')}{selectedChartUser ? ` • ${selectedChartUser.split(' ')[0]}` : ''}</p>
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} layout="vertical" margin={PENDING_MARGIN}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={80} 
                    tick={AXIS_TICK}
                  />
                  <Tooltip 
                    cursor={TOOLTIP_CURSOR}
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM}
                    formatter={(value) => [value, t('chart_pending_tooltip')]}
                  />
                  <Bar 
                    dataKey="count" 
                    radius={BAR_RADIUS}
                    onClick={(data) => {
                      const fullName = data.payload ? data.payload.fullName : data.fullName;
                      setSelectedChartUser(prev => prev === fullName ? null : fullName);
                    }}
                    style={POINTER}
                  >
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={entry.fullName}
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
            <div className="chart-section glass-card clickable-chart active-chart">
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
                      style={POINTER}
                    >
                      {paidChartData.map((entry, index) => (
                        <Cell 
                          key={entry.fullName}
                          fill={`hsl(${index * 45 + 160}, 60%, 45%)`}
                          opacity={selectedChartUser && selectedChartUser !== entry.fullName ? 0.35 : 1}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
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
                      tick={AXIS_TICK}
                    />
                    <Tooltip 
                      cursor={TOOLTIP_CURSOR}
                      contentStyle={TOOLTIP_STYLE}
                      itemStyle={TOOLTIP_ITEM}
                      formatter={(value) => [value, t('chart_reasons_tooltip')]}
                    />
                    <Bar 
                      dataKey="count" 
                      radius={BAR_RADIUS}
                      onClick={(data) => {
                        const reasonName = data.payload ? data.payload.name : data.name;
                        setSelectedChartReason(prev => prev === reasonName ? null : reasonName);
                      }}
                      style={POINTER}
                    >
                      {reasonChartData.map((entry, index) => (
                        <Cell 
                          key={entry.name}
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
          {isAdmin && filterMode === 'A' && (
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
        ) : displayList.length === 0 ? (
          <div className="empty-state">
            <Inbox size={36} />
            <span>{t('list_empty')}</span>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="queue-table">
              <thead>
                <tr>
                  <th scope="col">{t('col_collaborator')}</th>
                  <th scope="col">{filterMode === 'A' ? t('col_reason_pending') : t('col_reason_history')}</th>
                  <th scope="col">{filterMode === 'A' ? t('col_doc_id') : t('col_payment_date')}</th>
                  {isAdmin && filterMode === 'A' && <th scope="col">{t('col_action')}</th>}
                  <th scope="col" className="actions-header">{filterMode === 'A' ? t('col_history') : t('col_status')}</th>
                </tr>
              </thead>
              <tbody>
                {displayList.map((item) => (
                  <QueueRow
                    key={item.main.RAZAO_SOCIAL}
                    item={item}
                    filterMode={filterMode}
                    isAdmin={isAdmin}
                    apiBase={API_BASE}
                    dateFmt={dateFmt}
                    t={t}
                    onSelect={setSelectedPerson}
                    onPay={handlePay}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
};
