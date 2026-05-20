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
  const { user } = useApp();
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
        <h1>Olá, {user?.username} 👋</h1>
        <p>Gerencie a dinâmica de cocas da SIAC conectada ao Oracle.</p>
      </section>

      {/* Stats Grid */}
      <div className="stats-grid">
        {filterMode === 'A' ? (
          <>
            <StatCard 
              title="Total Pendente" 
              value={cocas.length} 
              sub="Cocas na fila" 
              icon={<Coins className="text-primary" />}
              trend="Base Oracle"
            />
            <StatCard 
              title="Devedores Únicos" 
              value={new Set((Array.isArray(cocas) ? cocas : []).map(c => c.CADASTRO_ID || c.RAZAO_SOCIAL)).size} 
              sub="Colaboradores" 
              icon={<Users className="text-blue" />}
              trend="Agrupado"
            />
            <StatCard 
              title="Valor Total a Pagar" 
              value={(cocas.length * 13).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} 
              sub="R$ 13,00 por coca" 
              icon={<Coins className="text-red" />}
              trend="Financeiro"
            />
            <StatCard 
              title="Sorteio do Dia" 
              value={todayWinner ? todayWinner.split(' ')[0] : (user?.role === 'ADMIN' ? 'Sortear' : 'Aguardando')} 
              sub={todayWinner ? todayWinner : (user?.role === 'ADMIN' ? 'Clique para sortear' : 'Nenhum sorteio hoje')} 
              icon={<Dices className="text-green" />}
              trend={todayWinner ? new Date().toLocaleDateString('pt-BR') : 'Aleatório'}
              onClick={user?.role === 'ADMIN' ? handleDraw : undefined}
              isButton={user?.role === 'ADMIN'}
              winnerImage={winnerImage}
            />
          </>
        ) : (
          <>
            <StatCard 
              title="Total de Cocas Pagas" 
              value={paidCocas.length} 
              sub="Cocas quitadas" 
              icon={<Coins className="text-primary" />}
              trend="Histórico"
            />
            <StatCard 
              title="Pagadores Únicos" 
              value={new Set((Array.isArray(paidCocas) ? paidCocas : []).map(c => c.CADASTRO_ID || c.RAZAO_SOCIAL)).size} 
              sub="Colaboradores" 
              icon={<Users className="text-blue" />}
              trend="Histórico"
            />
            <StatCard 
              title="Valor Total Pago" 
              value={(paidCocas.length * 13).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} 
              sub="R$ 13,00 por coca" 
              icon={<Coins className="text-green" />}
              trend="Financeiro"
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
                <h3>Cocas Pendentes</h3>
              </div>
              <p>Top 8 devedores atuais{selectedChartUser ? ` • ${selectedChartUser.split(' ')[0]}` : ''}</p>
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
                    formatter={(value) => [value, "Cocas Pendentes"]}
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
                  <h3>Cocas Pagas</h3>
                </div>
                <p>Ranking de colaboradores que já pagaram{selectedChartUser ? ` • ${selectedChartUser.split(' ')[0]}` : ''}</p>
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
                  <h3>Motivos</h3>
                </div>
                <p>Distribuição por tipo de ocorrência{selectedChartReason ? ` • ${selectedChartReason}` : ''}</p>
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
                      formatter={(value) => [value, "Quantidade de cocas"]}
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
          <h2>{filterMode === 'A' ? 'Fila de Pendências' : 'Histórico de Pagamentos'}</h2>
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
              <Dices size={18} /> Sortear Nome
            </button>
          )}
          {user?.role === 'ADMIN' && filterMode === 'A' && (
            <button className="primary-btn" onClick={() => setIsAddingCoca(true)}>
              <Plus size={18} /> Novo Registro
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
                  <th>Colaborador</th>
                  <th>Motivo ({filterMode === 'A' ? 'Recente' : 'Histórico'})</th>
                  <th>{filterMode === 'A' ? 'ID Documento' : 'Data Pagamento'}</th>
                  {user?.role === 'ADMIN' && filterMode === 'A' && <th>Ação</th>}
                  <th className="actions-header">{filterMode === 'A' ? 'Histórico' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {displayList.map((item) => (
                  <tr key={`${item.main.RAZAO_SOCIAL}-${item.main.DOCUMENTO_ID}-${Math.random()}`}>
                    <td>
                      <div 
                        className="user-cell clickable-name" 
                        onClick={() => setSelectedPerson(item)}
                        title="Ver histórico completo"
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
                        new Date(item.main.DT_RECEBIMENTO || Date.now()).toLocaleDateString('pt-BR')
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
                            Baixar Coca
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
                            title="Ver todas as cocas"
                          >
                            <span>+{item.count - 1}</span>
                          </button>
                        ) : (
                          filterMode === 'A' ? (
                            <div className="single-badge"><CheckCircle2 size={16} /></div>
                          ) : (
                            <div className="status-badge paid">Pago</div>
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
