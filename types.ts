
export interface FinancialEntry {
  tipo: string;
  valor: number;
  descricao: string;
  data: string;
  fixVar: 'FIX' | 'VAR';
}

export interface DashboardStats {
  totalSpending: number;
  byType: { name: string; value: number }[];
  fixVarComparison: { name: string; value: number }[];
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  TABLE = 'table',
  ADD = 'add'
}
