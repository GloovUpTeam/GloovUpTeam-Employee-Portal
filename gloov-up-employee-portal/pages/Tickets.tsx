
import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MOCK_TICKETS, CURRENT_USER, TEAM_MEMBERS } from '../services/mockData';
import { Ticket, TicketNote, TicketAttachment } from '../types';
import { 
  Search, Filter, Ticket as TicketIcon, CheckCircle2, 
  AlertCircle, Lock, Paperclip, Send, UploadCloud, 
  MoreHorizontal, FileText, ChevronRight, X, Clock, User
} from 'lucide-react';

const Tickets: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [tickets, setTickets] = useState<Ticket[]>(MOCK_TICKETS);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [assignedToMe, setAssignedToMe] = useState(true); // Default to assigned

  // Inputs
  const [noteText, setNoteText] = useState('');

  // Initialize filters from URL params if present
  useEffect(() => {
    const filterParam = searchParams.get('filter');
    if (filterParam === 'assignedToMe') {
      setAssignedToMe(true);
    }
  }, [searchParams]);

  // Derived State
  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchPriority = priorityFilter === 'All' || t.priority === priorityFilter;
      const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchAssignee = assignedToMe ? t.assignedTo === CURRENT_USER.id : true;

      return matchStatus && matchPriority && matchSearch && matchAssignee;
    });
  }, [tickets, statusFilter, priorityFilter, searchQuery, assignedToMe]);

  // Actions
  const handleStatusChange = (newStatus: Ticket['status']) => {
    if (!selectedTicket) return;
    const updatedTicket = { 
      ...selectedTicket, 
      status: newStatus, 
      updatedAt: new Date().toISOString() 
    };
    
    setTickets(prev => prev.map(t => t.id === selectedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
  };

  const handleAddNote = () => {
    if (!selectedTicket || !noteText.trim()) return;

    const newNote: TicketNote = {
      id: Math.random().toString(),
      author: CURRENT_USER.name,
      note: noteText,
      createdAt: new Date().toISOString()
    };

    const updatedTicket = {
      ...selectedTicket,
      internalNotes: [...(selectedTicket.internalNotes || []), newNote],
      updatedAt: new Date().toISOString()
    };

    setTickets(prev => prev.map(t => t.id === selectedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
    setNoteText('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedTicket || !e.target.files || e.target.files.length === 0) return;
    
    const file = e.target.files[0];
    const newAttachment: TicketAttachment = {
      id: Math.random().toString(),
      fileName: file.name,
      fileUrl: '#', // Simulate URL
      uploadedAt: new Date().toISOString(),
      uploadedBy: CURRENT_USER.name,
      size: `${(file.size / 1024).toFixed(1)} KB`
    };

    const updatedTicket = {
      ...selectedTicket,
      attachments: [...(selectedTicket.attachments || []), newAttachment],
      updatedAt: new Date().toISOString()
    };

    setTickets(prev => prev.map(t => t.id === selectedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
  };

  // Helpers
  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'Critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'High': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'Medium': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getStatusColor = (s: string) => {
    switch(s) {
      case 'Open': return 'text-green-400';
      case 'In Progress': return 'text-blue-400';
      case 'Resolved': return 'text-purple-400';
      case 'Closed': return 'text-gray-500';
      default: return 'text-gray-400';
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <TicketIcon className="text-[#1DCD9C]" size={28} /> Tickets
          </h2>
          <p className="text-gray-400 text-sm">Manage support requests and bug reports.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setAssignedToMe(!assignedToMe)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              assignedToMe 
                ? 'bg-[#1DCD9C]/10 text-[#1DCD9C] border-[#1DCD9C]/30' 
                : 'bg-[#222] text-gray-400 border-gray-700 hover:text-white'
            }`}
          >
            Assigned to me
          </button>
          
          <div className="relative">
            <Search className="absolute left-3 top-2 text-gray-500" size={16} />
            <input 
              type="text" 
              placeholder="Search tickets..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#222] border border-gray-700 rounded-lg pl-9 pr-4 py-1.5 text-sm text-white focus:border-[#1DCD9C] outline-none w-48"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Ticket List (Left Pane) */}
        <div className={`flex-1 flex flex-col bg-[#222] border border-gray-800 rounded-xl overflow-hidden ${selectedTicket ? 'hidden lg:flex' : 'flex'}`}>
          {/* List Toolbar */}
          <div className="p-4 border-b border-gray-800 bg-[#1a1a1a] flex gap-3 overflow-x-auto">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#111] border border-gray-700 text-white text-xs rounded-md px-2 py-1 outline-none"
            >
              <option value="All">All Status</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
            <select 
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-[#111] border border-gray-700 text-white text-xs rounded-md px-2 py-1 outline-none"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto">
             {filteredTickets.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8 text-center">
                 <TicketIcon size={48} className="mb-4 opacity-20" />
                 <p className="text-sm">No tickets match your filters.</p>
               </div>
             ) : (
               <table className="w-full text-left">
                 <thead className="bg-[#1a1a1a] text-xs text-gray-500 uppercase sticky top-0 z-10">
                    <tr>
                       <th className="p-4 font-medium">Ticket</th>
                       <th className="p-4 font-medium hidden md:table-cell">Priority</th>
                       <th className="p-4 font-medium">Status</th>
                    </tr>
                 </thead>
                 <tbody className="text-sm divide-y divide-gray-800">
                    {filteredTickets.map(ticket => (
                       <tr 
                          key={ticket.id}
                          onClick={() => setSelectedTicket(ticket)}
                          className={`cursor-pointer transition-colors hover:bg-white/5 ${selectedTicket?.id === ticket.id ? 'bg-[#1DCD9C]/5 border-l-2 border-[#1DCD9C]' : ''}`}
                       >
                          <td className="p-4">
                             <div className="flex flex-col gap-1">
                                <span className="font-semibold text-gray-200 line-clamp-1">{ticket.title}</span>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                   <span className="font-mono">{ticket.id}</span>
                                   <span>•</span>
                                   <span>{formatTime(ticket.updatedAt)}</span>
                                </div>
                             </div>
                          </td>
                          <td className="p-4 hidden md:table-cell">
                             <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPriorityColor(ticket.priority)}`}>
                                {ticket.priority}
                             </span>
                          </td>
                          <td className="p-4">
                             <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${getStatusColor(ticket.status).replace('text-', 'bg-')}`} />
                                <span className={`text-xs ${getStatusColor(ticket.status)}`}>{ticket.status}</span>
                             </div>
                          </td>
                       </tr>
                    ))}
                 </tbody>
               </table>
             )}
          </div>
        </div>

        {/* Detail View (Right Pane) */}
        <div className={`flex-[1.5] bg-[#222] border border-gray-800 rounded-xl flex flex-col overflow-hidden ${!selectedTicket ? 'hidden lg:flex' : 'flex'}`}>
          {selectedTicket ? (
            <>
              {/* Detail Header */}
              <div className="p-6 border-b border-gray-800 bg-[#1a1a1a] flex flex-col gap-4">
                 <div className="flex justify-between items-start">
                    <button 
                       onClick={() => setSelectedTicket(null)}
                       className="lg:hidden text-gray-400 mb-4 hover:text-white"
                    >
                       <ChevronRight className="rotate-180" size={24} />
                    </button>
                    <div className="flex gap-2">
                       <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getPriorityColor(selectedTicket.priority)}`}>
                          {selectedTicket.priority}
                       </span>
                       <span className="px-2 py-0.5 rounded text-xs border border-gray-700 text-gray-400 bg-gray-800">
                          {selectedTicket.type}
                       </span>
                    </div>
                    <select 
                       value={selectedTicket.status}
                       onChange={(e) => handleStatusChange(e.target.value as any)}
                       className={`text-xs font-bold bg-[#111] border border-gray-700 rounded px-3 py-1 outline-none focus:border-[#1DCD9C] ${getStatusColor(selectedTicket.status)}`}
                    >
                       <option value="Open">Open</option>
                       <option value="In Progress">In Progress</option>
                       <option value="Resolved">Resolved</option>
                       <option value="Closed">Closed</option>
                    </select>
                 </div>
                 
                 <div>
                    <h1 className="text-xl font-bold text-white mb-2">{selectedTicket.title}</h1>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                       <span className="flex items-center gap-1">
                          <TicketIcon size={12} /> {selectedTicket.id}
                       </span>
                       <span className="flex items-center gap-1">
                          <User size={12} /> Reporter: <span className="text-gray-300">{selectedTicket.reporter}</span>
                       </span>
                       <span className="flex items-center gap-1">
                          <Clock size={12} /> Created: {new Date(selectedTicket.createdAt).toLocaleDateString()}
                       </span>
                    </div>
                 </div>
              </div>

              {/* Detail Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                 
                 {/* Description */}
                 <section>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Description</h3>
                    <div className="bg-[#1a1a1a] p-4 rounded-lg border border-gray-800 text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                       {selectedTicket.description}
                    </div>
                 </section>

                 {/* Attachments */}
                 <section>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                       <Paperclip size={14} /> Attachments & Fixes
                    </h3>
                    
                    <div className="space-y-3">
                       {selectedTicket.attachments?.map(file => (
                          <div key={file.id} className="flex items-center justify-between p-3 bg-[#1a1a1a] border border-gray-800 rounded-lg group">
                             <div className="flex items-center gap-3">
                                <div className="bg-gray-800 p-2 rounded">
                                   <FileText size={16} className="text-gray-400" />
                                </div>
                                <div>
                                   <p className="text-sm font-medium text-gray-200">{file.fileName}</p>
                                   <p className="text-[10px] text-gray-500">
                                      {file.size} • Uploaded by {file.uploadedBy} • {new Date(file.uploadedAt).toLocaleDateString()}
                                   </p>
                                </div>
                             </div>
                             <a href="#" className="text-xs text-[#1DCD9C] hover:underline opacity-0 group-hover:opacity-100 transition-opacity">Download</a>
                          </div>
                       ))}
                    </div>

                    <div className="mt-3">
                       <label className="flex items-center justify-center gap-2 w-full p-3 border border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-[#1DCD9C] hover:text-[#1DCD9C] text-gray-500 transition-colors text-xs">
                          <UploadCloud size={16} />
                          <span>Upload file or fix patch</span>
                          <input type="file" className="hidden" onChange={handleFileUpload} />
                       </label>
                    </div>
                 </section>

                 {/* Internal Notes */}
                 <section className="bg-yellow-900/5 rounded-xl border border-yellow-900/20 p-4">
                    <div className="flex items-center gap-2 mb-4">
                       <Lock size={14} className="text-yellow-600" />
                       <h3 className="text-xs font-bold text-yellow-600 uppercase tracking-wider">Internal Notes</h3>
                    </div>

                    <div className="space-y-4 mb-4">
                       {selectedTicket.internalNotes?.map(note => (
                          <div key={note.id} className="relative pl-4 border-l-2 border-gray-700">
                             <div className="flex justify-between items-baseline mb-1">
                                <span className="text-sm font-bold text-gray-300">{note.author}</span>
                                <span className="text-[10px] text-gray-600">{formatTime(note.createdAt)}</span>
                             </div>
                             <p className="text-sm text-gray-400">{note.note}</p>
                          </div>
                       ))}
                       {(!selectedTicket.internalNotes || selectedTicket.internalNotes.length === 0) && (
                          <p className="text-xs text-gray-600 italic">No internal notes yet.</p>
                       )}
                    </div>

                    <div className="flex gap-2">
                       <textarea 
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Add a private note..."
                          className="flex-1 bg-[#111] border border-gray-700 rounded-lg p-2 text-sm text-white focus:border-yellow-600 outline-none resize-none h-10 min-h-[40px] focus:h-20 transition-all"
                       />
                       <button 
                          onClick={handleAddNote}
                          disabled={!noteText.trim()}
                          className="bg-yellow-700 text-white px-3 rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                       >
                          <Send size={16} />
                       </button>
                    </div>
                 </section>

              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
               <div className="w-16 h-16 bg-[#1a1a1a] rounded-full flex items-center justify-center mb-4">
                  <TicketIcon size={32} className="opacity-20" />
               </div>
               <p>Select a ticket to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tickets;
