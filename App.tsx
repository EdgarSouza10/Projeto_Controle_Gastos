
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppTab, FinancialEntry } from './types';
import { parseCSVData, getFinancialInsights } from './services/geminiService';
import { Dashboard } from './components/Dashboard';
import { ExpenseTable } from './components/ExpenseTable';
import { AddExpense } from './components/AddExpense';

const CSV_URL = 'https://docs.google.com/spreadsheets/d/1yTqwupalrHB1EFrB-I02hAWM9jF2A1PREHQLXTMBhhQ/export?format=csv&gid=18222555';
const GOOGLE_SHEET_EDIT_URL = 'https://docs.google.com/spreadsheets/d/1yTqwupalrHB1EFrB-I02hAWM9jF2A1PREHQLXTMBhhQ/edit#gid=18222555'; // URL for direct sheet editing

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [data, setData] = useState<FinancialEntry[]>([]);
  const [insights, setInsights] = useState<string>('Analisando dados...');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Swipe gesture state
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);
  const minSwipeDistance = 70;

  const tabsOrder = [AppTab.DASHBOARD, AppTab.TABLE, AppTab.ADD];

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(CSV_URL);
      if (!response.ok) throw new Error("Erro ao carregar planilha pública.");
      const csvText = await response.text();
      const parsed = await parseCSVData(csvText);
      
      if (parsed.length === 0) {
        throw new Error("Nenhum dado encontrado na planilha. Verifique as colunas.");
      }

      setData(parsed);
      const aiInsights = await getFinancialInsights(parsed);
      setInsights(aiInsights);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erro desconhecido ao carregar dados.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Swipe handling logic
  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStart.current || !touchEnd.current) return;
    
    const distance = touchStart.current - touchEnd.current;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    const currentIndex = tabsOrder.indexOf(activeTab);

    if (isLeftSwipe && currentIndex < tabsOrder.length - 1) {
      // Finger moved R -> L: Next Tab
      setActiveTab(tabsOrder[currentIndex + 1]);
    } else if (isRightSwipe && currentIndex > 0) {
      // Finger moved L -> R: Previous Tab
      setActiveTab(tabsOrder[currentIndex - 1]);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col relative overflow-x-hidden"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Header */}
      <header className="bg-indigo-700 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-lg">
              <svg className="w-8 h-8 text-indigo-700" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter">FINCHECK</h1>
              <p className="text-xs text-indigo-200 uppercase font-bold">Dashboard Engine v2.6</p>
            </div>
          </div>

          <nav className="flex bg-indigo-800/50 p-1 rounded-xl">
            {tabsOrder.map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === tab ? 'bg-white text-indigo-700 shadow' : 'text-indigo-100 hover:text-white'}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1).replace('table', 'Tabela').replace('dashboard', 'Dashboard').replace('add', 'Adicionar')}
              </button>
            ))}
          </nav>

          <button 
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Atualizar
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {loading && data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium">Processando dados com Inteligência Artificial...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 p-8 rounded-xl text-center max-w-xl mx-auto">
            <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-xl font-bold text-red-700 mb-2">Ops! Algo deu errado.</h2>
            <p className="text-red-600 mb-6">{error}</p>
            <button 
              onClick={fetchData}
              className="bg-red-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Tentar Novamente
            </button>
          </div>
        ) : (
          <div className="transition-all duration-300 ease-in-out">
            {activeTab === AppTab.DASHBOARD && <Dashboard data={data} insights={insights} />}
            {activeTab === AppTab.TABLE && <ExpenseTable data={data} />}
            {activeTab === AppTab.ADD && <AddExpense googleSheetUrl={GOOGLE_SHEET_EDIT_URL} />}
          </div>
        )}
      </main>

      {/* Floating Action Button (FAB) */}
      {activeTab !== AppTab.ADD && (
        <button
          onClick={() => setActiveTab(AppTab.ADD)}
          className="fixed bottom-8 right-8 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50 group"
          aria-label="Adicionar novo gasto"
        >
          <svg className="w-8 h-8 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span className="absolute right-full mr-3 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Adicionar Gasto
          </span>
        </button>
      )}

      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            FinCheck Dashboard Engine &copy; {new Date().getFullYear()} - Conectado à planilha pública.
          </p>
          <div className="mt-2 flex justify-center gap-4">
             <a href={GOOGLE_SHEET_EDIT_URL} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 text-xs font-bold underline">
                Editar Dados na Planilha
             </a>
             <span className="text-gray-300">|</span>
             <a href={CSV_URL} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 text-xs font-bold underline">
                Ver Dados Brutos (CSV)
             </a>
             <span className="text-gray-300">|</span>
             <span className="text-gray-400 text-xs italic">Dica: Deslize para os lados para trocar de aba</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
