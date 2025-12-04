import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ServiceRequest, RequestStatus } from '../types';
import { CheckCircle, Clock, AlertCircle, XCircle } from 'lucide-react';

// --- Types ---
interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}

interface RequestPieChartProps {
  requests: ServiceRequest[];
}

// --- Components ---

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => (
  <div className={`bg-white p-6 rounded-xl shadow-md border-l-4 ${color} flex items-center justify-between`}>
    <div>
      <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">{title}</p>
      <h3 className="text-3xl font-bold text-slate-800 mt-1">{value}</h3>
    </div>
    <div className="p-3 bg-slate-100 rounded-full text-slate-600">
      {icon}
    </div>
  </div>
);

export const RequestStatsChart: React.FC<RequestPieChartProps> = ({ requests }) => {
  const data = [
    { name: 'Pending', value: requests.filter(r => r.status === RequestStatus.PENDING).length, color: '#f59e0b' },
    { name: 'In Progress', value: requests.filter(r => r.status === RequestStatus.IN_PROGRESS).length, color: '#3b82f6' },
    { name: 'Resolved', value: requests.filter(r => r.status === RequestStatus.RESOLVED).length, color: '#10b981' },
    { name: 'Rejected', value: requests.filter(r => r.status === RequestStatus.REJECTED).length, color: '#ef4444' },
    { name: 'Unassigned', value: requests.filter(r => !r.assignedToId).length, color: '#94a3b8' },
  ].filter(d => d.value > 0);

  const total = requests.length;

  const renderLabel = (entry: any) => {
    return `${entry.name} (${((entry.value / total) * 100).toFixed(0)}%)`;
  };

  if (total === 0) return <div className="text-center p-10 text-slate-400">No data available</div>;

  return (
    <div className="h-80 w-full bg-white p-4 rounded-xl shadow-md">
      <h3 className="text-lg font-bold mb-4 text-slate-700">Request Analytics</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            label={renderLabel}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const PasswordStrengthMeter: React.FC<{ password: string }> = ({ password }) => {
  const calculateStrength = (pwd: string) => {
    let score = 0;
    if (!pwd) return 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = calculateStrength(password);
  const colors = ['bg-slate-200', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
  const labels = ['None', 'Very Weak', 'Weak', 'Medium', 'Strong', 'Very Strong'];

  return (
    <div className="mt-2">
      <div className="flex gap-1 h-1.5 mb-1">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div 
            key={idx} 
            className={`flex-1 rounded-full transition-colors duration-300 ${idx <= strength ? colors[strength] : 'bg-slate-200'}`} 
          />
        ))}
      </div>
      <p className={`text-xs text-right ${strength >= 4 ? 'text-green-600' : 'text-slate-500'}`}>
        {labels[strength]}
      </p>
    </div>
  );
};
