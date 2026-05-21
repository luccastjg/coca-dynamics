import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useApp, AppProvider } from './contexts/AppContext';
import { MainLayout } from './layouts/MainLayout';
import { LoginPage } from './pages/LoginPage';

const Dashboard = lazy(() => import('./pages/Dashboard').then(module => ({ default: module.Dashboard })));
const Collaborators = lazy(() => import('./pages/Collaborators').then(module => ({ default: module.Collaborators })));
const Refis = lazy(() => import('./pages/Refis').then(module => ({ default: module.Refis })));

// Modals
import { DetailsModal } from './components/modals/DetailsModal';
import { WinnerModal } from './components/modals/WinnerModal';
import { ConfirmModal } from './components/modals/ConfirmModal';
import { AddCocaModal } from './components/modals/AddCocaModal';
import { AddCollaboratorModal } from './components/modals/AddCollaboratorModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { LogoutConfirmModal } from './components/modals/LogoutConfirmModal';

import { getNumericId } from './utils/helpers';
import './App.css';

const MainApp = () => {
  const { user, API_BASE, handleLogout } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [cocas, setCocas] = useState([]);
  const [paidCocas, setPaidCocas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [winner, setWinner] = useState(null);
  const [winnerImage, setWinnerImage] = useState(null);
  const [confirmData, setConfirmData] = useState(null);
  const [isAddingCoca, setIsAddingCoca] = useState(false);
  const [isAddingCollaborator, setIsAddingCollaborator] = useState(false);
  const [collabRefresh, setCollabRefresh] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Chart local filtering states
  const [selectedChartUser, setSelectedChartUser] = useState(null);
  const [selectedChartReason, setSelectedChartReason] = useState(null);

  const [todayWinner, setTodayWinner] = useState(null);

  const todayKey = `coca_winner_${new Date().toISOString().split('T')[0]}`;

  // Fetch local daily winner on mount
  useEffect(() => {
    fetch(`${API_BASE}/api/daily-winner`)
      .then(res => res.json())
      .then(data => {
        if (data.found && data.winnerName) {
          setTodayWinner(data.winnerName);
          localStorage.setItem(todayKey, data.winnerName);
          if (data.winnerCadastroId) {
            fetch(`${API_BASE}/api/collaborator-photo/${data.winnerCadastroId}`)
              .then(r => r.json())
              .then(photoData => {
                if (photoData.found) setWinnerImage(photoData.photo);
                else setWinnerImage(null);
              });
          } else {
            setWinnerImage(data.winnerImage);
          }
        } else {
          setTodayWinner(null);
          setWinnerImage(null);
          localStorage.removeItem(todayKey);
        }
      })
      .catch(() => {
        const localSaved = localStorage.getItem(todayKey);
        if (localSaved) {
          setTodayWinner(localSaved);
        }
      });
  }, [API_BASE, todayKey]);

  // Polling for daily winner
  useEffect(() => {
    const interval = setInterval(() => {
      fetch(`${API_BASE}/api/daily-winner`)
        .then(res => res.json())
        .then(data => {
          if (data.found) {
            if (data.winnerName !== todayWinner) {
              setTodayWinner(data.winnerName);
              localStorage.setItem(todayKey, data.winnerName);
              if (data.winnerCadastroId) {
                fetch(`${API_BASE}/api/collaborator-photo/${data.winnerCadastroId}`)
                  .then(r => r.json())
                  .then(photoData => {
                    if (photoData.found) setWinnerImage(photoData.photo);
                    else setWinnerImage(null);
                  });
              } else {
                setWinnerImage(data.winnerImage);
              }
            }
          } else {
            if (todayWinner !== null) {
              setTodayWinner(null);
              setWinnerImage(null);
              localStorage.removeItem(todayKey);
            }
          }
        })
        .catch(e => console.error("Erro no polling do ganhador:", e));
    }, 5000);
    return () => clearInterval(interval);
  }, [API_BASE, todayWinner, todayKey]);

  const fetchCocas = () => {
    setLoading(true);
    const p1 = fetch(`${API_BASE}/api/cocas`).then(res => res.json());
    const p2 = fetch(`${API_BASE}/api/cocas/paid`).then(res => res.json());

    Promise.all([p1, p2])
      .then(([pending, paid]) => {
        if (Array.isArray(pending)) setCocas(pending);
        if (Array.isArray(paid)) setPaidCocas(paid);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro no fetch:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (user) fetchCocas();
  }, [user]);

  // Clear chart filters and search term on tab change
  useEffect(() => {
    setSelectedChartUser(null);
    setSelectedChartReason(null);
    setSearchTerm('');
  }, [activeTab]);

  if (!user) {
    return <LoginPage />;
  }

  const handleSaveNewCoca = async (newCoca) => {
    if (user.role !== 'ADMIN') return;
    try {
      const res = await fetch(`${API_BASE}/api/cocas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCoca)
      });
      const data = await res.json();
      if (res.ok) {
        setIsAddingCoca(false);
        fetchCocas();
      } else {
        alert("Erro ao salvar: " + data.error);
      }
    } catch (err) {
      alert("Erro de conexão ao salvar");
    }
  };

  const handleSaveNewCollaborator = async (newCollab) => {
    try {
      const res = await fetch(`${API_BASE}/api/collaborators`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCollab)
      });
      const data = await res.json();
      if (res.ok) {
        setIsAddingCollaborator(false);
        setCollabRefresh(prev => prev + 1);
        alert("Colaborador cadastrado com sucesso! A visualização foi atualizada.");
      } else {
        alert("Erro ao cadastrar: " + data.error);
      }
    } catch (err) {
      alert("Erro de conexão ao cadastrar");
    }
  };

  const handlePay = async (docId, name) => {
    if (user.role !== 'ADMIN') {
      alert("Apenas administradores podem baixar cocas.");
      return;
    }
    setConfirmData({ docId, name });
  };

  const executePay = async (paymentDate) => {
    if (!confirmData) return;
    const { docId } = confirmData;
    
    try {
      const res = await fetch(`${API_BASE}/api/cocas/pay/${docId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentDate })
      });
      const data = await res.json();
      if (res.ok) {
        setConfirmData(null);
        fetchCocas();
        if (selectedPerson) setSelectedPerson(null);
      } else {
        alert("Erro: " + data.error);
        setConfirmData(null);
      }
    } catch (err) {
      alert("Erro ao processar baixa");
      setConfirmData(null);
    }
  };

  const handleCancelPay = async (docId, name) => {
    if (user.role !== 'ADMIN') {
      alert("Apenas administradores podem cancelar baixas.");
      return;
    }

    if (!window.confirm(`Deseja realmente cancelar a baixa da coca #${docId} de ${name}?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/cocas/unpay/${docId}`, { method: 'PUT' });
      const data = await res.json();
      if (res.ok) {
        fetchCocas();
        if (selectedPerson) {
          setSelectedPerson(prev => {
            if (!prev) return null;
            const updateCoca = c => c.DOCUMENTO_ID === docId ? { ...c, STATUS: 'A', DT_RECEBIMENTO: null } : c;
            const updatedMain = updateCoca(prev.main);
            const updatedOthers = prev.others.map(updateCoca);
            return {
              ...prev,
              main: updatedMain,
              others: updatedOthers
            };
          });
        }
      } else {
        alert("Erro ao cancelar baixa: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao se conectar ao servidor");
    }
  };

  const handleDraw = async () => {
    if (user.role !== 'ADMIN') {
      alert("Apenas administradores podem realizar o sorteio.");
      return;
    }
    
    const uniqueCollabs = [];
    const seen = new Set();
    
    (Array.isArray(cocas) ? cocas : []).forEach(c => {
      if (c.CADASTRO_ID && c.RAZAO_SOCIAL && !seen.has(c.CADASTRO_ID)) {
        seen.add(c.CADASTRO_ID);
        uniqueCollabs.push({ id: c.CADASTRO_ID, name: c.RAZAO_SOCIAL });
      }
    });

    if (uniqueCollabs.length === 0) {
      alert("Ninguém na fila para o sorteio!");
      return;
    }
    
    const randomIndex = Math.floor(Math.random() * uniqueCollabs.length);
    const winnerObj = uniqueCollabs[randomIndex];
    
    localStorage.setItem(todayKey, winnerObj.name);
    setTodayWinner(winnerObj.name);

    let currentWinnerImage = null;
    try {
      const res = await fetch(`${API_BASE}/api/collaborator-photo/${winnerObj.id}`);
      const data = await res.json();
      if (data.found) {
        currentWinnerImage = data.photo;
        setWinnerImage(data.photo);
      } else {
        setWinnerImage(null);
      }
    } catch (err) {
      setWinnerImage(null);
    }

    fetch(`${API_BASE}/api/daily-winner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        winnerName: winnerObj.name, 
        winnerCadastroId: winnerObj.id, 
        winnerImage: currentWinnerImage 
      })
    }).catch(e => console.error("Erro ao salvar ganhador no servidor:", e));

    setWinner(winnerObj.name);
  };

  // Computations for Dashboard
  const filterMode = activeTab === 'dashboard' ? 'A' : 'B';
  const activeData = filterMode === 'A' ? cocas : paidCocas;

  const paidCocasFilteredByUser = (Array.isArray(paidCocas) ? paidCocas : []).filter(c => {
    return !selectedChartUser || c.RAZAO_SOCIAL === selectedChartUser;
  });

  const paidCocasFilteredByReason = (Array.isArray(paidCocas) ? paidCocas : []).filter(c => {
    const reason = c.OBSERVACAO_03 || "Sem Motivo";
    return !selectedChartReason || reason === selectedChartReason;
  });

  const activeDataFiltered = (Array.isArray(activeData) ? activeData : []).filter(c => {
    const matchesUser = !selectedChartUser || c.RAZAO_SOCIAL === selectedChartUser;
    const reason = c.OBSERVACAO_03 || "Sem Motivo";
    const matchesReason = !selectedChartReason || reason === selectedChartReason;
    return matchesUser && matchesReason;
  });

  const groupedData = activeDataFiltered.reduce((acc, current) => {
    const name = current.RAZAO_SOCIAL || "Desconhecido";
    if (!acc[name]) {
      acc[name] = { main: current, others: [], count: 1 };
    } else {
      const isNewer = getNumericId(current.DOCUMENTO_ID) > getNumericId(acc[name].main.DOCUMENTO_ID);
      if (isNewer) {
        acc[name].others.push(acc[name].main);
        acc[name].main = current;
      } else {
        acc[name].others.push(current);
      }
      acc[name].count += 1;
    }
    return acc;
  }, {});

  const displayList = Object.values(groupedData).filter(item => {
    const matchesSearch = item.main.RAZAO_SOCIAL && item.main.RAZAO_SOCIAL.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }).sort((a, b) => b.count - a.count);

  const chartData = Object.entries(
    (Array.isArray(cocas) ? cocas : []).reduce((acc, c) => {
      const name = c.RAZAO_SOCIAL || "Desconhecido";
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({
      name: name.split(' ')[0],
      fullName: name,
      count: count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const paidChartData = Object.entries(
    paidCocasFilteredByReason.reduce((acc, c) => {
      const name = c.RAZAO_SOCIAL || "Desconhecido";
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({
      name: name.split(' ')[0],
      fullName: name,
      count: count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const reasonChartData = Object.entries(
    paidCocasFilteredByUser.reduce((acc, c) => {
      const reason = c.OBSERVACAO_03 || "Sem Motivo";
      acc[reason] = (acc[reason] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({
      name: name,
      count: count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <MainLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onOpenSettings={() => setIsSettingsOpen(true)}
      onOpenLogout={() => setShowLogoutConfirm(true)}
      showSearch={activeTab === 'users'}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      onClearHistory={() => {
        setTodayWinner(null);
        setWinnerImage(null);
        localStorage.removeItem(todayKey);
      }}
    >
      <Suspense fallback={
        <div className="skeleton-container" style={{ padding: '24px' }}>
          <div className="skeleton-row large"></div>
          <div className="skeleton-row"></div>
          <div className="skeleton-row medium"></div>
        </div>
      }>
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' || activeTab === 'queue' ? (
            <Dashboard 
              activeTab={activeTab}
              cocas={cocas}
              paidCocas={paidCocas}
              todayWinner={todayWinner}
              winnerImage={winnerImage}
              handleDraw={handleDraw}
              loading={loading}
              displayList={displayList}
              chartData={chartData}
              paidChartData={paidChartData}
              reasonChartData={reasonChartData}
              selectedChartUser={selectedChartUser}
              setSelectedChartUser={setSelectedChartUser}
              selectedChartReason={selectedChartReason}
              setSelectedChartReason={setSelectedChartReason}
              setSelectedPerson={setSelectedPerson}
              handlePay={handlePay}
              setIsAddingCoca={setIsAddingCoca}
            />
          ) : activeTab === 'users' ? (
            <Collaborators 
              searchTerm={searchTerm}
              onAdd={() => setIsAddingCollaborator(true)}
              refreshTrigger={collabRefresh}
            />
          ) : activeTab === 'refis' && user.role === 'ADMIN' ? (
            <Refis 
              cocas={cocas}
              fetchCocas={fetchCocas}
            />
          ) : null}
        </AnimatePresence>
      </Suspense>

      {/* Modals */}
      <AnimatePresence>
        {selectedPerson && (
          <DetailsModal 
            person={selectedPerson}
            onClose={() => setSelectedPerson(null)}
            onPay={handlePay}
            onCancelPay={handleCancelPay}
            userRole={user.role}
          />
        )}
        {winner && (
          <WinnerModal 
            name={winner}
            image={winnerImage}
            onClose={() => setWinner(null)}
          />
        )}
        {confirmData && (
          <ConfirmModal 
            data={confirmData}
            onConfirm={executePay}
            onCancel={() => setConfirmData(null)}
          />
        )}
        {isAddingCoca && (
          <AddCocaModal 
            onClose={() => setIsAddingCoca(false)}
            onSave={handleSaveNewCoca}
          />
        )}
        {isAddingCollaborator && (
          <AddCollaboratorModal 
            onClose={() => setIsAddingCollaborator(false)}
            onSave={handleSaveNewCollaborator}
            apiBase={API_BASE}
          />
        )}
        {isSettingsOpen && (
          <SettingsModal 
            onClose={() => setIsSettingsOpen(false)}
          />
        )}
        {showLogoutConfirm && (
          <LogoutConfirmModal 
            onConfirm={() => {
              handleLogout();
              setShowLogoutConfirm(false);
              setActiveTab('dashboard');
            }}
            onCancel={() => setShowLogoutConfirm(false)}
          />
        )}
      </AnimatePresence>
    </MainLayout>
  );
};

const App = () => (
  <AppProvider>
    <MainApp />
  </AppProvider>
);

export default App;
