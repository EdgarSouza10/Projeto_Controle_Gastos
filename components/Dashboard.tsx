
import React, { useMemo, useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { FinancialEntry } from '../types';
import { StatsCard } from './StatsCard';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
const FIX_VAR_COLORS: Record<string, string> = {
  'FIX': '#3B82F6', // Blue
  'VAR': '#F59E0B'  // Amber/Orange
};

interface DashboardProps {
  data: FinancialEntry[];
  insights: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, insights }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFixVar, setSelectedFixVar] = useState<string | null>(null);

  // Monitor screen size for responsive chart layout
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Filter logic
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const categoryMatch = !selectedCategory || item.tipo === selectedCategory;
      const fixVarMatch = !selectedFixVar || item.fixVar === selectedFixVar;
      return categoryMatch && fixVarMatch;
    });
  }, [data, selectedCategory, selectedFixVar]);

  const stats = useMemo(() => {
    const total = filteredData.reduce((acc, curr) => acc + curr.valor, 0);
    
    const typeMap: Record<string, number> = {};
    const fixVarMap: Record<string, number> = { 'FIX': 0, 'VAR': 0 };

    filteredData.forEach(item => {
      // Distribution by type (Summation)
      typeMap[item.tipo] = (typeMap[item.tipo] || 0) + item.valor;
      
      // FIX vs VAR comparison
      if (item.fixVar === 'FIX' || item.fixVar === 'VAR') {
        fixVarMap[item.fixVar] += item.valor;
      }
    });

    return {
      totalSpending: total,
      byType: Object.entries(typeMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value),
      fixVarComparison: Object.entries(fixVarMap).map(([name, value]) => ({ name, value })),
    };
  }, [filteredData]);

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedFixVar(null);
  };

  const currencyFormatter = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Active Filters Header */}
      {(selectedCategory || selectedFixVar) && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-indigo-900">Filtros Ativos:</span>
            {selectedCategory && (
              <span className="bg-white border border-indigo-200 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 shadow-sm">
                Categoria: {selectedCategory}
                <button onClick={() => setSelectedCategory(null)} className="hover:text-red-500">✕</button>
              </span>
            )}
            {selectedFixVar && (
              <span className="bg-white border border-indigo-200 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 shadow-sm">
                Tipo: {selectedFixVar === 'FIX' ? 'Fixo' : 'Variável'}
                <button onClick={() => setSelectedFixVar(null)} className="hover:text-red-500">✕</button>
              </span>
            )}
          </div>
          <button 
            onClick={clearFilters}
            className="text-indigo-600 hover:text-indigo-800 text-sm font-black uppercase tracking-tight"
          >
            Limpar Todos os Filtros
          </button>
        </div>
      )}

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard 
          title="Gasto Selecionado" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.totalSpending)} 
          color="bg-white"
        />
        <StatsCard 
          title="Gastos Fixos" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.fixVarComparison.find(i => i.name === 'FIX')?.value || 0)} 
          color="bg-blue-50"
        />
        <StatsCard 
          title="Gastos Variáveis" 
          value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.fixVarComparison.find(i => i.name === 'VAR')?.value || 0)} 
          color="bg-orange-50"
        />
      </div>

      {/* Primary Chart: Distribution Percentual */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="mb-4 flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold text-gray-700">Distribuição Percentual por Categoria</h3>
            <p className="text-xs text-gray-400 uppercase">Clique em uma fatia para filtrar</p>
          </div>
        </div>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.byType}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={5}
                dataKey="value"
                nameKey="name"
                onClick={(entry) => setSelectedCategory(selectedCategory === entry.name ? null : entry.name)}
                className="cursor-pointer"
                label={({ name, percent }) => isMobile ? null : `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {stats.byType.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[index % COLORS.length]} 
                    stroke={selectedCategory === entry.name ? '#000' : 'none'}
                    strokeWidth={2}
                    opacity={selectedCategory && selectedCategory !== entry.name ? 0.3 : 1}
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)} 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Total by Category Chart - Responsive Bar Layout */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-700">Somatório por Categoria</h3>
          <p className="text-xs text-gray-400 uppercase">Clique em uma barra para filtrar</p>
        </div>
        <div className={isMobile ? "h-[600px]" : "h-[450px]"}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={stats.byType} 
              layout={isMobile ? "vertical" : "horizontal"}
              onClick={(state) => {
                if (state && state.activePayload && state.activePayload[0]) {
                  const category = state.activePayload[0].payload.name;
                  setSelectedCategory(selectedCategory === category ? null : category);
                }
              }}
              margin={isMobile 
                ? { top: 20, right: 60, left: 20, bottom: 20 } 
                : { top: 30, right: 30, left: 20, bottom: 40 }
              }
            >
              <CartesianGrid strokeDasharray="3 3" vertical={!isMobile} horizontal={isMobile} stroke="#f0f0f0" />
              
              {isMobile ? (
                <>
                  <XAxis type="number" hide />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    width={100} 
                    tick={{ fontSize: 11, fontWeight: 'bold', fill: '#374151' }}
                  />
                </>
              ) : (
                <>
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 12, fontWeight: 'bold', fill: '#374151' }} 
                    dy={10}
                    height={50}
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fontWeight: '500' }} />
                </>
              )}

              <Tooltip 
                cursor={{ fill: '#f9fafb' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)} 
              />
              
              <Bar 
                dataKey="value" 
                className="cursor-pointer"
                radius={isMobile ? [0, 6, 6, 0] : [6, 6, 0, 0]} 
                label={{ 
                  position: isMobile ? 'right' : 'top', 
                  formatter: currencyFormatter, 
                  fontSize: 12, 
                  fontWeight: '800', 
                  fill: '#111827',
                  offset: 10
                }} 
              >
                {stats.byType.map((entry, index) => (
                  <Cell 
                    key={`cell-bar-${index}`} 
                    fill={COLORS[index % COLORS.length]} 
                    opacity={selectedCategory && selectedCategory !== entry.name ? 0.3 : 1}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* FIX vs VAR Donut Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-700">Composição FIX vs VAR</h3>
          <p className="text-xs text-gray-400 uppercase">Clique para filtrar por tipo de gasto</p>
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.fixVarComparison}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={8}
                dataKey="value"
                nameKey="name"
                className="cursor-pointer"
                onClick={(entry) => setSelectedFixVar(selectedFixVar === entry.name ? null : entry.name)}
                label={({ name, percent }) => `${name === 'FIX' ? 'Fixo' : 'Variável'}: ${(percent * 100).toFixed(0)}%`}
              >
                {stats.fixVarComparison.map((entry, index) => (
                  <Cell 
                    key={`cell-fv-${index}`} 
                    fill={FIX_VAR_COLORS[entry.name] || '#CBD5E1'} 
                    stroke={selectedFixVar === entry.name ? '#000' : 'none'}
                    strokeWidth={2}
                    opacity={selectedFixVar && selectedFixVar !== entry.name ? 0.3 : 1}
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="middle" align="right" layout="vertical" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Insights Section */}
      <div className="bg-indigo-900 text-white p-6 rounded-xl shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-6 h-6 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <h3 className="text-lg font-bold">Insights Inteligentes (Gemini AI)</h3>
        </div>
        <div className="text-indigo-100 leading-relaxed whitespace-pre-line">
          {insights}
        </div>
      </div>
    </div>
  );
};
