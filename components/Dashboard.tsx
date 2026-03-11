import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Activity, Users, AlertTriangle, Cpu } from 'lucide-react';
import { GenerationStats } from '../types';

interface DashboardProps {
  stats: GenerationStats;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${color} text-white`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const data = [
    { name: 'Conflicts', value: stats.conflicts, color: '#ef4444' },
    { name: 'Lab Util %', value: stats.labUtilization, color: '#3b82f6' },
    { name: 'Fac Load', value: stats.facultyLoad, color: '#10b981' },
    { name: 'Unassigned', value: stats.unassignedSlots, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Conflicts" 
          value={stats.conflicts} 
          icon={<AlertTriangle size={24} />} 
          color={stats.conflicts > 0 ? "bg-red-500" : "bg-green-500"} 
        />
        <StatCard 
          title="Lab Utilization" 
          value={`${stats.labUtilization}%`} 
          icon={<Cpu size={24} />} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Active Sessions" 
          value={stats.facultyLoad} 
          icon={<Activity size={24} />} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Total Batches" 
          value="12" 
          icon={<Users size={24} />} 
          color="bg-indigo-500" 
        />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-64">
        <h3 className="text-lg font-semibold text-slate-700 mb-4">Generation Metrics</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip 
              cursor={{fill: 'transparent'}}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;