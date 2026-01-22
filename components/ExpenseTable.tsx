
import React, { useState, useMemo } from 'react';
import { FinancialEntry } from '../types';

interface ExpenseTableProps {
  data: FinancialEntry[];
}

export const ExpenseTable: React.FC<ExpenseTableProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('Todos');
  const [classFilter, setClassFilter] = useState('Todos');

  // Get unique categories for the filter dropdown
  const categories = useMemo(() => {
    const types = new Set(data.map(item => item.tipo));
    return ['Todos', ...Array.from(types).sort()];
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchesSearch = item.descricao.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           item.tipo.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'Todos' || item.tipo === typeFilter;
      const matchesClass = classFilter === 'Todos' || item.fixVar === classFilter;
      
      return matchesSearch && matchesType && matchesClass;
    });
  }, [data, searchTerm, typeFilter, classFilter]);

  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('Todos');
    setClassFilter('Todos');
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Buscar</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Filtrar por descrição..."
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="w-full md:w-48">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Categoria</label>
          <select 
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="w-full md:w-40">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Classificação</label>
          <select 
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
          >
            <option value="Todos">Todos</option>
            <option value="FIX">Fixo (FIX)</option>
            <option value="VAR">Variável (VAR)</option>
          </select>
        </div>

        {(searchTerm || typeFilter !== 'Todos' || classFilter !== 'Todos') && (
          <button 
            onClick={clearFilters}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 pb-3"
          >
            Limpar Filtros
          </button>
        )}
      </div>

      {/* Results Summary */}
      <div className="flex justify-between items-center px-2">
        <p className="text-xs text-gray-500 font-medium">
          Mostrando <span className="text-gray-900 font-bold">{filteredData.length}</span> de <span className="font-bold">{data.length}</span> registros
        </p>
        <p className="text-xs text-gray-500 font-medium">
          Total Filtrado: <span className="text-indigo-600 font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(filteredData.reduce((acc, curr) => acc + curr.valor, 0))}</span>
        </p>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 font-bold text-gray-700 uppercase text-xs tracking-wider">Data</th>
                <th className="px-6 py-4 font-bold text-gray-700 uppercase text-xs tracking-wider">Tipo</th>
                <th className="px-6 py-4 font-bold text-gray-700 uppercase text-xs tracking-wider">Descrição</th>
                <th className="px-6 py-4 font-bold text-gray-700 uppercase text-xs tracking-wider">Fix/Var</th>
                <th className="px-6 py-4 font-bold text-gray-700 uppercase text-xs tracking-wider text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredData.length > 0 ? (
                filteredData.map((entry, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">{entry.data}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      <span className="bg-gray-100 group-hover:bg-indigo-50 group-hover:text-indigo-700 px-2 py-1 rounded text-xs transition-colors">{entry.tipo}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{entry.descricao}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${entry.fixVar === 'FIX' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                        {entry.fixVar}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(entry.valor)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    <svg className="w-12 h-12 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Nenhum registro encontrado para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
