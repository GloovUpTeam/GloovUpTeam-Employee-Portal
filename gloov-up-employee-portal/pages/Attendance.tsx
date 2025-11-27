
import React, { useState, useMemo, useRef } from 'react';
import { MOCK_ATTENDANCE, MOCK_LEAVE_REQUESTS } from '../services/mockData';
import { LeaveRequest } from '../types';
import { MapPin, CalendarDays, History, ChevronLeft, ChevronRight, PieChart, TrendingUp, Calendar } from 'lucide-react';

const Attendance: React.FC = () => {
  // Initialize to October 2023 to match mock data, or use new Date() in a real app
  const [selectedMonth, setSelectedMonth] = useState(new Date('2023-10-01'));
  const monthInputRef = useRef<HTMLInputElement>(null);

  // State for Leave Request
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS);
  const [leaveForm, setLeaveForm] = useState({ type: 'Casual Leave', from: '', to: '', reason: '' });

  // Filter attendance records for the selected month
  const monthlyRecords = useMemo(() => {
    return MOCK_ATTENDANCE.filter(record => {
      const recordDate = new Date(record.date);
      return (
        recordDate.getMonth() === selectedMonth.getMonth() &&
        recordDate.getFullYear() === selectedMonth.getFullYear()
      );
    });
  }, [selectedMonth]);

  // Compute summary statistics
  const summary = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;

    monthlyRecords.forEach(r => {
      if (r.status === 'Present') {
        present++;
      } else if (r.status === 'Late') {
        present++; // Late counts as present
        late++;
      } else if (r.status === 'Absent') {
        absent++;
      }
    });

    const totalMarked = monthlyRecords.length;
    const percentage = totalMarked === 0 ? 0 : Math.round((present / totalMarked) * 100);

    return {
      totalMarked,
      present,
      late,
      absent,
      percentage
    };
  }, [monthlyRecords]);

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!leaveForm.from || !leaveForm.to || !leaveForm.reason) return;
    
    const newRequest: LeaveRequest = {
       id: Math.random().toString(),
       type: leaveForm.type,
       fromDate: leaveForm.from,
       toDate: leaveForm.to,
       reason: leaveForm.reason,
       status: 'Pending'
    };
    setLeaveRequests([newRequest, ...leaveRequests]);
    setLeaveForm({ type: 'Casual Leave', from: '', to: '', reason: '' });
  };

  const changeMonth = (delta: number) => {
     const newDate = new Date(selectedMonth);
     newDate.setMonth(newDate.getMonth() + delta);
     setSelectedMonth(newDate);
  };

  const handleMonthPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      const [year, month] = e.target.value.split('-');
      // Month is 0-indexed in Date constructor
      const newDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      setSelectedMonth(newDate);
    }
  };

  const openMonthPicker = () => {
    if (monthInputRef.current) {
      // Safe check for showPicker support
      if (typeof monthInputRef.current.showPicker === 'function') {
        try {
          monthInputRef.current.showPicker();
        } catch (error) {
          // Fallback if showPicker fails for some reason
          monthInputRef.current.click();
        }
      } else {
        monthInputRef.current.click();
      }
    }
  };

  return (
    <div className="space-y-8">
       {/* Hidden Month Input */}
       <input 
          type="month" 
          ref={monthInputRef}
          onChange={handleMonthPickerChange}
          style={{ display: 'none' }}
          value={`${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}`}
       />

       {/* Top Section: Summary Cards */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Attendance Summary */}
          <div className="bg-[#222] border border-gray-800 rounded-xl p-6 relative overflow-hidden flex flex-col justify-center">
             <div className="absolute top-0 right-0 w-32 h-32 bg-[#1DCD9C] blur-[80px] opacity-10 rounded-full pointer-events-none" />
             <div className="flex items-center justify-between mb-4">
                <h2 className="text-gray-400 text-xs font-bold uppercase tracking-widest">Summary</h2>
                <button 
                  onClick={openMonthPicker}
                  className="p-1 -mr-1 hover:bg-white/10 rounded-lg transition-colors text-[#1DCD9C]"
                  title="Select Month"
                >
                   <Calendar size={18} />
                </button>
             </div>
             
             <div className="text-3xl font-mono text-white font-bold mb-1">
                {summary.present} <span className="text-gray-500 text-lg">/ {summary.totalMarked} Days</span>
             </div>
             <p className="text-gray-500 text-sm mb-3">
                Present (including Late days)
             </p>
             
             <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg w-fit">
                <span className="font-bold">{summary.absent}</span> Days Absent
             </div>
          </div>

          {/* Card 2: Performance Stats */}
          <div className="bg-[#222] border border-gray-800 rounded-xl p-6 flex flex-col justify-center">
             <div className="flex items-center justify-between mb-6">
                <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Performance</span>
                <PieChart size={18} className="text-orange-400" />
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1a1a1a] p-3 rounded-lg border border-gray-800">
                   <p className="text-xs text-gray-500 mb-1">Attendance Rate</p>
                   <p className="text-xl text-white font-mono flex items-center gap-2">
                      {summary.percentage}% 
                      <TrendingUp size={14} className="text-[#1DCD9C]" />
                   </p>
                </div>
                <div className="bg-[#1a1a1a] p-3 rounded-lg border border-gray-800">
                   <p className="text-xs text-gray-500 mb-1">Late Arrivals</p>
                   <p className="text-xl text-white font-mono flex items-center gap-2">
                      {summary.late}
                      {summary.late > 0 && <span className="text-xs text-orange-400 font-sans px-1.5 py-0.5 bg-orange-500/10 rounded">Alert</span>}
                   </p>
                </div>
             </div>
             <p className="text-xs text-gray-500 mt-4">
                * Late arrivals are counted as Present but flagged for review.
             </p>
          </div>

          {/* Card 3: Location Info */}
          <div className="bg-[#222] border border-gray-800 rounded-xl p-6 flex flex-col justify-center items-center text-center">
             <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 mb-3">
                <MapPin size={24} />
             </div>
             <p className="text-white font-medium">Registered Location</p>
             <p className="text-sm text-gray-500">Office Network (192.168.1.104)</p>
             <div className="mt-4 flex items-center gap-2 text-xs text-green-500 bg-green-500/5 px-3 py-1 rounded-full">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Auto-Tracking Active
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* History */}
          <div className="lg:col-span-2 bg-[#222] border border-gray-800 rounded-xl p-6">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                   <History size={20} className="text-[#1DCD9C]" /> Attendance History
                </h3>
                <div className="flex items-center gap-4 bg-[#1a1a1a] rounded-lg p-1">
                   <button onClick={() => changeMonth(-1)} className="p-1 hover:text-white text-gray-500"><ChevronLeft size={16} /></button>
                   <span className="text-sm font-medium w-32 text-center select-none">
                      {selectedMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                   </span>
                   <button onClick={() => changeMonth(1)} className="p-1 hover:text-white text-gray-500"><ChevronRight size={16} /></button>
                </div>
             </div>

             <div className="overflow-x-auto">
                {monthlyRecords.length === 0 ? (
                   <div className="text-center py-12 text-gray-500">
                      <p>No attendance records found for this month.</p>
                   </div>
                ) : (
                   <table className="w-full text-left border-collapse">
                      <thead>
                         <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase">
                            <th className="p-4">Date</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Check In</th>
                            <th className="p-4">Check Out</th>
                         </tr>
                      </thead>
                      <tbody className="text-sm">
                         {monthlyRecords.map((record, idx) => (
                            <tr key={idx} className="border-b border-gray-800 hover:bg-white/5 transition-colors">
                               <td className="p-4 font-medium text-gray-300">{record.date}</td>
                               <td className="p-4">
                                  <span className={`px-2 py-1 rounded text-xs ${
                                     record.status === 'Present' ? 'bg-green-500/20 text-green-400' :
                                     record.status === 'Late' ? 'bg-orange-500/20 text-orange-400' :
                                     'bg-red-500/20 text-red-400'
                                  }`}>
                                     {record.status}
                                  </span>
                               </td>
                               <td className="p-4 text-gray-400 font-mono">{record.checkIn || '-'}</td>
                               <td className="p-4 text-gray-400 font-mono">{record.checkOut || '-'}</td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                )}
             </div>
          </div>

          {/* Leave Requests */}
          <div className="space-y-6">
             {/* Form */}
             <div className="bg-[#222] border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                   <CalendarDays size={20} className="text-[#1DCD9C]" /> Request Leave
                </h3>
                <form onSubmit={handleLeaveSubmit} className="space-y-4">
                   <div>
                      <label className="block text-xs text-gray-500 mb-1">Type</label>
                      <select 
                         value={leaveForm.type}
                         onChange={e => setLeaveForm({...leaveForm, type: e.target.value})}
                         className="w-full bg-[#111] border border-gray-700 rounded p-2 text-sm text-white outline-none focus:border-[#1DCD9C]"
                      >
                         <option>Casual Leave</option>
                         <option>Sick Leave</option>
                         <option>Unpaid Leave</option>
                      </select>
                   </div>
                   <div className="grid grid-cols-2 gap-2">
                      <div>
                         <label className="block text-xs text-gray-500 mb-1">From</label>
                         <input 
                            type="date" 
                            value={leaveForm.from}
                            onChange={e => setLeaveForm({...leaveForm, from: e.target.value})}
                            className="w-full bg-[#111] border border-gray-700 rounded p-2 text-sm text-white outline-none focus:border-[#1DCD9C]"
                         />
                      </div>
                      <div>
                         <label className="block text-xs text-gray-500 mb-1">To</label>
                         <input 
                            type="date" 
                            value={leaveForm.to}
                            onChange={e => setLeaveForm({...leaveForm, to: e.target.value})}
                            className="w-full bg-[#111] border border-gray-700 rounded p-2 text-sm text-white outline-none focus:border-[#1DCD9C]"
                         />
                      </div>
                   </div>
                   <div>
                      <label className="block text-xs text-gray-500 mb-1">Reason</label>
                      <textarea 
                         value={leaveForm.reason}
                         onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})}
                         className="w-full bg-[#111] border border-gray-700 rounded p-2 text-sm text-white outline-none focus:border-[#1DCD9C] h-20 resize-none"
                      />
                   </div>
                   <button type="submit" className="w-full bg-white text-black font-bold py-2 rounded hover:bg-gray-200 transition-colors text-sm">
                      Submit Request
                   </button>
                </form>
             </div>
             
             {/* List */}
             <div className="bg-[#222] border border-gray-800 rounded-xl p-6">
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">My Requests</h4>
                <div className="space-y-3">
                   {leaveRequests.map(req => (
                      <div key={req.id} className="bg-[#1a1a1a] p-3 rounded-lg border border-gray-800">
                         <div className="flex justify-between items-start mb-2">
                            <span className="text-white font-medium text-sm">{req.type}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                               req.status === 'Approved' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                               req.status === 'Rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                               'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                            }`}>
                               {req.status}
                            </span>
                         </div>
                         <p className="text-xs text-gray-500 mb-1">{req.fromDate} to {req.toDate}</p>
                         <p className="text-xs text-gray-400 italic">"{req.reason}"</p>
                      </div>
                   ))}
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};

export default Attendance;
