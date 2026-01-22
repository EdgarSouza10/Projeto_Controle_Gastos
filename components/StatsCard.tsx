
import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, color = 'bg-white' }) => {
  return (
    <div className={`${color} p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center justify-center transition-transform hover:scale-105`}>
      <div className="text-gray-500 text-sm font-medium mb-1 uppercase tracking-wider">{title}</div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      {icon && <div className="mt-2">{icon}</div>}
    </div>
  );
};
