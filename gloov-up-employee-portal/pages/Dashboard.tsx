
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Activity as ActivityIcon,
  FileText,
  Server
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
} from 'recharts';
import { MOCK_TASKS, MOCK_TICKETS, MOCK_ACTIVITIES, CURRENT_USER } from '../services/mockData';
import { Activity, TaskStatus } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  // Tasks Logic: Filter by User, then count Completed vs Total
  const myTasks = useMemo(() => MOCK_TASKS.filter(t => t.assignedTo === CURRENT_USER.id), []);
  const completedTasksCount = myTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
  const totalTasksCount = myTasks.length;
  const highPriorityTasksCount = myTasks.filter(t => t.priority === 'High' || t.priority === 'Urgent').length;

  // Tickets Logic: Filter by User, then count Open vs Total
  const myTickets = useMemo(() => MOCK_TICKETS.filter(t => t.assignedTo === CURRENT_USER.id), []);
  const openTicketsCount = myTickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length;
  const totalTicketsCount = myTickets.length;

  // Sort activities by date descending and take top 3
  const recentActivities = [...MOCK_ACTIVITIES]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const productivityData = [
    { name: 'Mon', completed: 4, pending: 2 },
    { name: 'Tue', completed: 3, pending: 4 },
    { name: 'Wed', completed: 5, pending: 1 },
    { name: 'Thu', completed: 6, pending: 2 },
    { name: 'Fri', completed: 4, pending: 3 },
  ];

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'task': return { icon: CheckCircle2, color: 'bg-[#1DCD9C]' };
      case 'ticket': return { icon: AlertCircle, color: 'bg-orange-400' };
      case 'file': return { icon: FileText, color: 'bg-blue-400' };
      case 'attendance': return { icon: Clock, color: 'bg-purple-400' };
      case 'system': return { icon: Server, color: 'bg-gray-400' };
      default: return { icon: ActivityIcon, color: 'bg-gray-400' };
    }
  };

  const formatActivityTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} mins ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 172800) return 'Yesterday';
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Welcome back, Alex.</h2>
          <p className="text-gray-400 mt-1">Here's what's happening in your workspace today.</p>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-2xl font-mono text-[#1DCD9C]">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          <p className="text-sm text-gray-500">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric'})}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Clickable Tasks Card */}
        <div 
          onClick={() => navigate('/tasks?filter=assigned')}
          role="button"
          aria-label="View assigned tasks"
          className="bg-[#222] p-5 rounded-xl border border-gray-800 hover:border-[#1DCD9C]/50 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm group-hover:text-white transition-colors">Task Completion</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">
            {completedTasksCount} <span className="text-gray-500 text-xl">/ {totalTasksCount}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">{highPriorityTasksCount} high priority</p>
        </div>

        {/* Clickable Tickets Card */}
        <div 
          onClick={() => navigate('/tickets?filter=assignedToMe')}
          role="button"
          aria-label="View assigned tickets"
          className="bg-[#222] p-5 rounded-xl border border-gray-800 hover:border-[#1DCD9C]/50 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm group-hover:text-white transition-colors">Ticket Status</span>
            <div className="p-2 bg-orange-500/10 text-orange-400 rounded-lg">
              <AlertCircle size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">
            {openTicketsCount} <span className="text-gray-500 text-xl">/ {totalTicketsCount}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">Open tickets assigned</p>
        </div>

        {/* Read-only Attendance Card */}
        <div className="bg-[#222] p-5 rounded-xl border border-gray-800 hover:border-[#1DCD9C]/50 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">Attendance</span>
            <div className="p-2 bg-[#1DCD9C]/10 text-[#1DCD9C] rounded-lg">
              <Clock size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">Present</p>
          <p className="text-xs text-gray-500 mt-1">Checked in at 9:02 AM</p>
        </div>

        {/* Read-only Productivity Card */}
        <div className="bg-[#222] p-5 rounded-xl border border-gray-800 hover:border-[#1DCD9C]/50 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">Productivity</span>
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
              <ActivityIcon size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">94%</p>
          <p className="text-xs text-gray-500 mt-1">+2% from last week</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-[#222] p-6 rounded-xl border border-gray-800">
          <h3 className="text-lg font-semibold text-white mb-6">Work Summary</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData}>
                <XAxis dataKey="name" stroke="#555" tick={{fill: '#888'}} axisLine={false} tickLine={false} />
                <YAxis stroke="#555" tick={{fill: '#888'}} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                  cursor={{fill: '#333'}}
                />
                <Bar dataKey="completed" stackId="a" fill="#1DCD9C" radius={[0, 0, 4, 4]} />
                <Bar dataKey="pending" stackId="a" fill="#333" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-[#222] p-6 rounded-xl border border-gray-800 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
          <div className="space-y-4 flex-1">
            {recentActivities.map(activity => {
              const { color } = getActivityIcon(activity.type);
              return (
                <div key={activity.id} className="flex gap-3">
                  <div className={`mt-1.5 w-2 h-2 rounded-full ${color} shrink-0`} />
                  <div>
                    <p className="text-sm text-gray-200">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500">{formatActivityTime(activity.createdAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
          
          <button 
            onClick={() => navigate('/activity')}
            className="w-full mt-6 py-2 text-sm text-center text-gray-400 hover:text-[#1DCD9C] border border-dashed border-gray-700 hover:border-[#1DCD9C] rounded-lg transition-colors"
          >
            View All Activity
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
