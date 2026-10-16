import React, { useState, useEffect, useRef, useMemo, useCallback, Suspense, lazy } from 'react';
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

import { getNumericId, photoUrl } from './utils/helpers';
import './App.css';

// Conta ocorrências por chave e devolve o top N ordenado (usado pelos gráficos).
const topCounts = (list, keyFn, limit, withNames) => {
  const counts = new Map();
  for (const item of list) {
    const key = keyFn(item);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts, ([key, count]) =>
    withNames ? { name: key.split(' ')[0], fullName: key, count } : { name: key, count }
  )
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};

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
  const winnerKeyRef = useRef(null);
  const hasLoadedRef = useRef(false);

  const todayKey = `coca_winner_${new Date().toISOString().split('T')[0]}`;

  // Pré-carrega a foto do ganhador (o navegador faz cache) e só a exibe se existir.
  const resolveWinnerImage = useCallback((cadastroId, fallback) => {
    if (!cadastroId) {
      setWinnerImage(fallback || null);
      return Promise.resolve();
    }
    const url = photoUrl(API_BASE, cadastroId);
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => { setWinnerImage(url); resolve(); };
      img.onerror = () => { setWinnerImage(null); resolve(); };
      img.src = url;
    });
  }, [API_BASE]);

  // Consulta o ganhador do dia na montagem e a cada 5s (pausa com a aba oculta).
  useEffect(() => {
    let cancelled = false;

    const poll = () => {
      if (document.hidden) return;
      fetch(`${API_BASE}/api/daily-winner`)
        .then(res => res.json())
        .then(data => {
          if (cancelled) return;
          if (data.found && data.winnerName) {
            const key = `${data.winnerName}|${data.winnerCadastroId || ''}`;
            setTodayWinner(data.winnerName);
            localStorage.setItem(todayKey, data.winnerName);
            if (winnerKeyRef.current !== key) {
              winnerKeyRef.current = key;
              resolveWinnerImage(data.winnerCadastroId, data.winnerImage);
            }
          } else if (winnerKeyRef.current !== null) {
            winnerKeyRef.current = null;
            setTodayWinner(null);
            setWinnerImage(null);
            localStorage.removeItem(todayKey);
          }
        })
        .catch(() => {
          const localSaved = localStorage.getItem(todayKey);
          if (!cancelled && localSaved) setTodayWinner(localSaved);
        });
    };

    poll();
    const interval = setInterval(poll, 5000);
    document.addEventListener('visibilitychange', poll);
    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [API_BASE, todayKey, resolveWinnerImage]);

  const fetchCocas = useCallback(() => {
    // Só mostra o skeleton na primeira carga; nas atualizações a tabela segue visível.
    if (!hasLoadedRef.current) setLoading(true);
    const p1 = fetch(`${API_BASE}/api/cocas`).then(res => res.json());
    const p2 = fetch(`${API_BASE}/api/cocas/paid`).then(res => res.json());

    Promise.all([p1, p2])
      .then(([pending, paid]) => {
        if (Array.isArray(pending)) setCocas(pending);
        if (Array.isArray(paid)) setPaidCocas(paid);
        hasLoadedRef.current = true;
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro no fetch:", err);
        setLoading(false);
      });
  }, [API_BASE]);

  useEffect(() => {
    if (user) fetchCocas();
  }, [user, fetchCocas]);

  // Clear chart filters and search term on tab change
  useEffect(() => {
    setSelectedChartUser(null);
    setSelectedChartReason(null);
    setSearchTerm('');
  }, [activeTab]);

  const isAdmin = user?.role === 'ADMIN';

  const handlePay = useCallback((docId, name) => {
    if (!isAdmin) {
      alert("Apenas administradores podem baixar cocas.");
      return;
    }
    setConfirmData({ docId, name });
  }, [isAdmin]);

  // ----- Derivados do dashboard (recalculados só quando seus dados mudam) -----
  const filterMode = activeTab === 'dashboard' ? 'A' : 'B';
  const activeData = filterMode === 'A' ? cocas : paidCocas;

  const groupedList = useMemo(() => {
    const groups = new Map();
    for (const current of activeData) {
      const reason = current.OBSERVACAO_03 || "Sem Motivo";
      if (selectedChartUser && current.RAZAO_SOCIAL !== selectedChartUser) continue;
      if (selectedChartReason && reason !== selectedChartReason) continue;

      const name = current.RAZAO_SOCIAL || "Desconhecido";
      const group = groups.get(name);
      if (!group) {
        groups.set(name, { main: current, mainId: getNumericId(current.DOCUMENTO_ID), others: [], count: 1 });
      } else {
        const currentId = getNumericId(current.DOCUMENTO_ID);
        if (currentId > group.mainId) {
          group.others.push(group.main);
          group.main = current;
          group.mainId = currentId;
        } else {
          group.others.push(current);
        }
        group.count += 1;
      }
    }
    return Array.from(groups.values());
  }, [activeData, selectedChartUser, selectedChartReason]);

  const displayList = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return groupedList
      .filter(item => item.main.RAZAO_SOCIAL && item.main.RAZAO_SOCIAL.toLowerCase().includes(term))
      .sort((a, b) => b.count - a.count);
  }, [groupedList, searchTerm]);

  const chartData = useMemo(() => topCounts(cocas, c => c.RAZAO_SOCIAL || "Desconhecido", 8, true), [cocas]);

  const paidChartData = useMemo(() => topCounts(
    paidCocas.filter(c => !selectedChartReason || (c.OBSERVACAO_03 || "Sem Motivo") === selectedChartReason),
    c => c.RAZAO_SOCIAL || "Desconhecido", 8, true
  ), [paidCocas, selectedChartReason]);

  const reasonChartData = useMemo(() => topCounts(
    paidCocas.filter(c => !selectedChartUser || c.RAZAO_SOCIAL === selectedChartUser),
    c => c.OBSERVACAO_03 || "Sem Motivo", 5, false
  ), [paidCocas, selectedChartUser]);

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
    
    cocas.forEach(c => {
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
    winnerKeyRef.current = `${winnerObj.name}|${winnerObj.id}`;
    setTodayWinner(winnerObj.name);

    // A foto não trafega mais no corpo do POST: o servidor guarda só o id do ganhador.
    fetch(`${API_BASE}/api/daily-winner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        winnerName: winnerObj.name, 
        winnerCadastroId: winnerObj.id
      })
    }).catch(e => console.error("Erro ao salvar ganhador no servidor:", e));

    await resolveWinnerImage(winnerObj.id);
    setWinner(winnerObj.name);
  };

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
