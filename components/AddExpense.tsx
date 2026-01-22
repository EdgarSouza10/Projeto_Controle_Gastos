
import React, { useState } from 'react';

interface AddExpenseProps {
  googleSheetUrl: string; // Add prop for Google Sheet URL
}

export const AddExpense: React.FC<AddExpenseProps> = ({ googleSheetUrl }) => {
  const [formData, setFormData] = useState({
    tipo: '',
    valor: '',
    descricao: '',
    data: new Date().toISOString().split('T')[0],
    fixVar: 'FIX' as 'FIX' | 'VAR'
  });
  const [generatedLine, setGeneratedLine] = useState('');

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tipo || !formData.valor || !formData.descricao || !formData.data) {
      alert("Por favor, preencha todos os campos.");
      return;
    }
    
    // Line format: Tipo | Valor | Descrição | Data | FIX/VAR
    const line = `${formData.tipo} | ${formData.valor} | ${formData.descricao} | ${formData.data} | ${formData.fixVar}`;
    setGeneratedLine(line);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLine);
    alert("Copiado!");
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 animate-in fade-in duration-500 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Adicionar Novo Gasto</h2>
      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <input 
              type="text" 
              placeholder="Ex: Alimentação"
              className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder-gray-600"
              value={formData.tipo}
              onChange={e => setFormData({...formData, tipo: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
            <input 
              type="number" 
              step="0.01"
              placeholder="0.00"
              className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder-gray-600"
              value={formData.valor}
              onChange={e => setFormData({...formData, valor: e.target.value})}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
          <input 
            type="text" 
            placeholder="Ex: Almoço no Restaurante"
            className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder-gray-600"
            value={formData.descricao}
            onChange={e => setFormData({...formData, descricao: e.target.value})}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
            <input 
              type="date" 
              className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900"
              value={formData.data}
              onChange={e => setFormData({...formData, data: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Classificação</label>
            <select 
              className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900"
              value={formData.fixVar}
              onChange={e => setFormData({...formData, fixVar: e.target.value as 'FIX' | 'VAR'})}
            >
              <option value="FIX">Fixo (FIX)</option>
              <option value="VAR">Variável (VAR)</option>
            </select>
          </div>
        </div>
        <button 
          type="submit"
          className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
        >
          Gerar Linha para Planilha
        </button>
      </form>

      {generatedLine && (
        <div className="mt-8 p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 animate-in slide-in-from-bottom-4 duration-300">
          <p className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wide">Linha gerada:</p>
          <div className="flex items-center gap-3">
            <code className="flex-1 bg-white p-3 rounded border border-gray-200 font-mono text-sm break-all">
              {generatedLine}
            </code>
            <button 
              onClick={copyToClipboard}
              className="bg-white border border-gray-300 p-3 rounded hover:bg-gray-100 transition-colors"
              title="Copiar para clipboard"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            </button>
          </div>
          <p className="mt-3 text-xs text-gray-400 italic">
            Copie esta linha e cole na próxima linha vazia da sua planilha Google.
          </p>
        </div>
      )}

      <div className="mt-8 pt-8 border-t border-gray-200 text-center">
        <a 
          href={googleSheetUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Abrir Planilha no Google Sheets
        </a>
        <p className="mt-4 text-xs text-gray-500">
          Você pode editar os dados diretamente na planilha do Google Sheets.
        </p>
      </div>
    </div>
  );
};
