
import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MOCK_TASKS, CURRENT_USER } from '../services/mockData';
import { Task, TaskPriority, TaskStatus } from '../types';
import { 
  Calendar, CheckCircle2, Circle, Clock, Sparkles, Filter, 
  ChevronRight, X, User, Paperclip, MessageSquare, Briefcase, Trash2
} from 'lucide-react';
import { generateTaskSummary } from '../services/geminiService';

const Tasks: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  
  // Filters State
  const [filterRange, setFilterRange] = useState<'Today' | 'Week' | 'All'>('All');
  const [assignedToMe, setAssignedToMe] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // Summaries state
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const [summaries, setSummaries] = useState<Record<string, string>>({});

  const today = new Date().toISOString().split('T')[0];

  // Initialize filters from URL params
  useEffect(() => {
    const filterParam = searchParams.get('filter');
    const priorityParam = searchParams.get('priority');
    const statusParam = searchParams.get('status');

    if (filterParam === 'assigned') {
      setAssignedToMe(true);
    }
    if (priorityParam) {
      setPriorityFilter(priorityParam);
    }
    if (statusParam) {
      setStatusFilter(statusParam);
    }
  }, [searchParams]);

  // Update URL params when filters change
  const updateParams = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === 'All') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const handlePriorityFilterChange = (val: string) => {
    setPriorityFilter(val);
    updateParams('priority', val);
  };

  const handleStatusFilterChange = (val: string) => {
    setStatusFilter(val);
    updateParams('status', val);
  };

  const handleAssignedToggle = () => {
    const newVal = !assignedToMe;
    setAssignedToMe(newVal);
    updateParams('filter', newVal ? 'assigned' : 'All');
  };

  const clearFilters = () => {
    setPriorityFilter('All');
    setStatusFilter('All');
    setAssignedToMe(false);
    setFilterRange('All');
    setSearchParams({});
  };

  const filteredTasks = useMemo(() => {
    let result = tasks;
    
    // Filter by assignment
    if (assignedToMe) {
      result = result.filter(t => t.assignedTo === CURRENT_USER.id);
    }

    // Filter by date range
    if (filterRange === 'Today') {
      result = result.filter(t => t.deadline === today);
    } 
    // "Week" logic simplified for demo
    
    // Filter by Priority
    if (priorityFilter !== 'All') {
      result = result.filter(t => t.priority === priorityFilter);
    }

    // Filter by Status
    if (statusFilter !== 'All') {
      result = result.filter(t => t.status === statusFilter);
    }

    return result;
  }, [tasks, filterRange, assignedToMe, priorityFilter, statusFilter]);

  // Logic for Report Cards - Scoped to filtered view
  const stats = useMemo(() => {
    return {
      dueToday: filteredTasks.filter(t => t.deadline === today && t.status !== TaskStatus.COMPLETED).length,
      completedToday: filteredTasks.filter(t => t.status === TaskStatus.COMPLETED && t.completedAt === today).length,
      completedTotal: filteredTasks.filter(t => t.status === TaskStatus.COMPLETED).length,
    };
  }, [filteredTasks]);

  const handleStatusChange = (id: string, newStatus: TaskStatus) => {
    const completedAt = newStatus === TaskStatus.COMPLETED ? today : undefined;
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus, completedAt } : t));
    
    if (selectedTask && selectedTask.id === id) {
      setSelectedTask(prev => prev ? { ...prev, status: newStatus, completedAt } : null);
    }
  };

  const handleSummarize = async (task: Task) => {
    if (summaries[task.id]) return;
    setSummarizingId(task.id);
    const summary = await generateTaskSummary(task.description);
    setSummaries(prev => ({ ...prev, [task.id]: summary }));
    setSummarizingId(null);
  };

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case TaskPriority.URGENT: return 'text-red-400 bg-red-400/10 border-red-400/20';
      case TaskPriority.HIGH: return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
      case TaskPriority.LOW: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
      default: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    }
  };

  const getStatusColor = (s: TaskStatus) => {
    switch (s) {
      case TaskStatus.COMPLETED: return 'text-[#1DCD9C]';
      case TaskStatus.ONGOING: return 'text-blue-400';
      case TaskStatus.CANCELLED: return 'text-red-400 line-through';
      default: return 'text-gray-400';
    }
  };

  const isFilterActive = assignedToMe || priorityFilter !== 'All' || statusFilter !== 'All' || filterRange !== 'All';

  return (
    <div className="flex flex-col h-full relative">
      {/* Header & Stats */}
      <div className="mb-6 space-y-6">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <h2 className="text-2xl font-bold text-white">Tasks</h2>
          
          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
             {/* Assigned Toggle */}
             <button 
                onClick={handleAssignedToggle}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  assignedToMe 
                    ? 'bg-[#1DCD9C]/10 text-[#1DCD9C] border-[#1DCD9C]/30' 
                    : 'bg-[#222] text-gray-400 border-gray-700 hover:text-white'
                }`}
             >
                Assigned to me
             </button>

             {/* Range Toggle */}
             <div className="flex items-center gap-2 bg-[#222] border border-gray-700 rounded-lg p-1">
              {['All', 'Week', 'Today'].map(range => (
                 <button
                   key={range}
                   onClick={() => setFilterRange(range as any)}
                   className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                     filterRange === range ? 'bg-[#1DCD9C] text-black' : 'text-gray-400 hover:text-white'
                   }`}
                 >
                   {range}
                 </button>
              ))}
            </div>

            {/* Separator */}
            <div className="hidden md:block w-px h-6 bg-gray-700 mx-1"></div>

            {/* Priority Filter */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500 hidden sm:block">Priority</label>
              <select 
                value={priorityFilter}
                onChange={(e) => handlePriorityFilterChange(e.target.value)}
                className="bg-[#222] border border-gray-700 text-white text-xs rounded-lg px-2 py-1.5 outline-none focus:border-[#1DCD9C]"
                aria-label="Filter by priority"
              >
                <option value="All">All</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Normal">Normal</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500 hidden sm:block">Status</label>
              <select 
                value={statusFilter}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
                className="bg-[#222] border border-gray-700 text-white text-xs rounded-lg px-2 py-1.5 outline-none focus:border-[#1DCD9C]"
                aria-label="Filter by status"
              >
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Clear Filters */}
            {isFilterActive && (
              <button 
                onClick={clearFilters}
                className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                title="Clear all filters"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#222] border border-gray-800 p-4 rounded-xl">
             <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">Due Today</p>
             <p className="text-3xl font-bold text-white mt-1">{stats.dueToday}</p>
          </div>
          <div className="bg-[#222] border border-gray-800 p-4 rounded-xl">
             <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">Completed Today</p>
             <p className="text-3xl font-bold text-[#1DCD9C] mt-1">{stats.completedToday}</p>
          </div>
          <div className="bg-[#222] border border-gray-800 p-4 rounded-xl">
             <p className="text-gray-400 text-xs uppercase font-bold tracking-wider">Total Completed</p>
             <p className="text-3xl font-bold text-blue-400 mt-1">{stats.completedTotal}</p>
          </div>
        </div>
      </div>

      {/* Task Table */}
      <div className="flex-1 bg-[#222] border border-gray-800 rounded-xl overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1a1a1a] border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wider">
                <th className="p-4 font-semibold w-1/3">Task Title</th>
                <th className="p-4 font-semibold">Project</th>
                <th className="p-4 font-semibold">Priority</th>
                <th className="p-4 font-semibold">Deadline</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredTasks.length === 0 ? (
                <tr>
                   <td colSpan={6} className="p-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Filter size={32} className="opacity-20" />
                        <p>No tasks match selected filters.</p>
                        <button onClick={clearFilters} className="text-[#1DCD9C] hover:underline text-xs">Clear filters</button>
                      </div>
                   </td>
                </tr>
              ) : (
                filteredTasks.map(task => (
                  <tr 
                    key={task.id} 
                    className="border-b border-gray-800 hover:bg-white/5 transition-colors group cursor-pointer"
                    onClick={() => setSelectedTask(task)}
                  >
                    <td className="p-4">
                      <p className={`font-medium ${task.status === TaskStatus.COMPLETED || task.status === TaskStatus.CANCELLED ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
                        {task.title}
                      </p>
                      {task.assignedTo === CURRENT_USER.id && (
                         <span className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                            <User size={10} /> Assigned to you
                         </span>
                      )}
                    </td>
                    <td className="p-4 text-gray-400">
                      {task.project ? (
                        <span className="flex items-center gap-1.5"><Briefcase size={14} /> {task.project}</span>
                      ) : '-'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="p-4 text-gray-400 font-mono">
                      {task.deadline}
                    </td>
                    <td className="p-4">
                      <span className={`flex items-center gap-1.5 ${getStatusColor(task.status)}`}>
                        {task.status === TaskStatus.COMPLETED && <CheckCircle2 size={16} />}
                        {task.status === TaskStatus.ONGOING && <Clock size={16} />}
                        {task.status === TaskStatus.PENDING && <Circle size={16} />}
                        {task.status === TaskStatus.CANCELLED && <X size={16} />}
                        {task.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button className="text-gray-500 hover:text-[#1DCD9C]">
                        <ChevronRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Details Drawer/Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedTask(null)}
          />
          
          {/* Drawer */}
          <div className="relative w-full max-w-md bg-[#1a1a1a] border-l border-gray-800 shadow-2xl h-full flex flex-col animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-6 border-b border-gray-800 flex justify-between items-start bg-[#111]">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">{selectedTask.title}</h3>
                <div className="flex gap-2">
                   <span className={`px-2 py-0.5 rounded text-xs border ${getPriorityColor(selectedTask.priority)}`}>
                      {selectedTask.priority}
                   </span>
                   <span className="text-xs text-gray-500 border border-gray-700 px-2 py-0.5 rounded flex items-center gap-1">
                      <Calendar size={12} /> {selectedTask.deadline}
                   </span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedTask(null)}
                className="text-gray-500 hover:text-white p-1 hover:bg-gray-800 rounded"
              >
                <X size={24} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Status Actions */}
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Update Status</h4>
                <div className="flex flex-wrap gap-1 bg-[#222] p-1 rounded-lg border border-gray-700">
                  {(['Pending', 'Ongoing', 'Completed', 'Cancelled'] as TaskStatus[]).map(status => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedTask.id, status)}
                      className={`flex-1 min-w-[80px] py-2 text-xs font-medium rounded transition-colors ${
                        selectedTask.status === status 
                          ? 'bg-[#1DCD9C] text-black shadow-sm' 
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description & AI */}
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</h4>
                <div className="bg-[#222] border border-gray-800 p-4 rounded-xl">
                   <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{selectedTask.description}</p>
                   
                   <div className="mt-4 pt-4 border-t border-gray-700">
                      {!summaries[selectedTask.id] ? (
                        <button 
                          onClick={() => handleSummarize(selectedTask)}
                          disabled={summarizingId === selectedTask.id}
                          className="flex items-center gap-2 text-xs text-[#1DCD9C] hover:underline"
                        >
                          <Sparkles size={12} />
                          {summarizingId === selectedTask.id ? 'Generating...' : 'Summarize with AI'}
                        </button>
                      ) : (
                        <div className="bg-[#1DCD9C]/10 border border-[#1DCD9C]/20 p-3 rounded text-xs text-[#1DCD9C]">
                           <strong className="flex items-center gap-1 mb-1"><Sparkles size={10} /> Summary</strong>
                           {summaries[selectedTask.id]}
                        </div>
                      )}
                   </div>
                </div>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-[#222] p-3 rounded-lg border border-gray-800">
                    <p className="text-xs text-gray-500 mb-1">Created By</p>
                    <div className="flex items-center gap-2">
                       <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                          {selectedTask.createdBy.charAt(0)}
                       </div>
                       <span className="text-sm text-gray-200">{selectedTask.createdBy}</span>
                    </div>
                 </div>
                 <div className="bg-[#222] p-3 rounded-lg border border-gray-800">
                    <p className="text-xs text-gray-500 mb-1">Created Date</p>
                    <span className="text-sm text-gray-200">{selectedTask.createdAt}</span>
                 </div>
              </div>

              {/* Attachments */}
              {selectedTask.attachments && selectedTask.attachments.length > 0 && (
                <div>
                   <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <Paperclip size={14} /> Attachments
                   </h4>
                   <div className="space-y-2">
                      {selectedTask.attachments.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-[#222] border border-gray-800 p-3 rounded-lg group hover:border-gray-600 transition-colors">
                           <div className="flex items-center gap-3">
                              <div className="bg-gray-800 p-2 rounded">
                                 <Briefcase size={16} className="text-gray-400" />
                              </div>
                              <div>
                                 <p className="text-sm text-gray-200 font-medium">{file.name}</p>
                                 <p className="text-xs text-gray-500">{file.size}</p>
                              </div>
                           </div>
                           <button className="text-xs text-[#1DCD9C] hover:underline">Download</button>
                        </div>
                      ))}
                   </div>
                </div>
              )}

              {/* Comments */}
              <div>
                 <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <MessageSquare size={14} /> Comments
                 </h4>
                 <div className="space-y-4">
                    {selectedTask.comments?.map(comment => (
                       <div key={comment.id} className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-900/50 flex items-center justify-center text-xs text-blue-200 font-bold shrink-0">
                             {comment.author.charAt(0)}
                          </div>
                          <div>
                             <div className="flex items-baseline gap-2">
                                <span className="text-sm font-semibold text-gray-200">{comment.author}</span>
                                <span className="text-[10px] text-gray-500">{comment.timestamp}</span>
                             </div>
                             <p className="text-sm text-gray-400 mt-0.5">{comment.text}</p>
                          </div>
                       </div>
                    ))}
                    {!selectedTask.comments?.length && (
                       <p className="text-xs text-gray-600 italic">No comments yet.</p>
                    )}
                 </div>
              </div>
            </div>
            
            {/* Drawer Footer */}
            <div className="p-4 border-t border-gray-800 bg-[#111]">
               <div className="relative">
                  <input 
                     type="text" 
                     placeholder="Add a comment..." 
                     className="w-full bg-[#222] border border-gray-700 rounded-lg pl-4 pr-10 py-3 text-sm text-white focus:border-[#1DCD9C] outline-none"
                  />
                  <button className="absolute right-2 top-2 p-1 text-[#1DCD9C] hover:bg-[#1DCD9C]/10 rounded">
                     <ChevronRight size={20} />
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
