
import React from 'react';
import { Download, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { MOCK_PAYROLL_SLIP } from '../services/mockData';
import { PayrollSlip } from '../types';

const formatINR = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
};

const Payroll: React.FC = () => {
  const slip = MOCK_PAYROLL_SLIP;
  
  // Calculate total payout including bonuses/penalties for the download file
  // (Assuming netPayable in mock is just the salary part based on previous UI logic)
  const finalPayout = slip.netPayable + slip.performanceBonus - slip.latePenalty;

  const generateAndDownloadSlip = (slipData: PayrollSlip) => {
    const content = `
GLOOV UP - PAYROLL SLIP
------------------------------------------------
Month:          ${slipData.month}
Employee:       ${slipData.employeeName}
Role:           ${slipData.role}
Payment Date:   ${slipData.paymentDate}
Bank:           ${slipData.bankName} (${slipData.accountNumber})
------------------------------------------------

EARNINGS
  Basic Salary:       ${formatINR(slipData.basicSalary)}
  House Allowance:    ${formatINR(slipData.houseAllowance)}
  Performance Bonus:  ${formatINR(slipData.performanceBonus)}

DEDUCTIONS
  Tax:                -${formatINR(slipData.taxDeductions)}
  Health Insurance:   -${formatINR(slipData.healthInsurance)}
  Late Penalty:       -${formatINR(slipData.latePenalty)}

------------------------------------------------
NET SALARY:           ${formatINR(slipData.netPayable)}
TOTAL ADJUSTMENTS:    ${formatINR(slipData.performanceBonus - slipData.latePenalty)}
------------------------------------------------
FINAL TRANSFER:       ${formatINR(finalPayout)}
------------------------------------------------
    `;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Format filename: payroll-slip-alex-sterling-october-2023.txt
    const filename = `payroll-slip-${slipData.employeeName.toLowerCase().replace(/\s+/g, '-')}-${slipData.month.toLowerCase().replace(/\s+/g, '-')}.txt`;
    
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Payroll & Salary</h2>
        <button 
          onClick={() => generateAndDownloadSlip(slip)}
          className="flex items-center gap-2 bg-[#222] border border-gray-700 text-white px-4 py-2 rounded-lg hover:border-[#1DCD9C] hover:text-[#1DCD9C] transition-colors text-sm"
        >
          <Download size={16} /> Download Slip
        </button>
      </div>

      {/* Salary Card */}
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#222] border border-gray-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <DollarSign size={120} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
          <div>
            <p className="text-gray-400 text-sm mb-1">Total Net Payable</p>
            <h3 className="text-5xl font-bold text-white tracking-tight">{formatINR(slip.netPayable)}</h3>
            <p className="text-[#1DCD9C] text-sm mt-2 flex items-center gap-1">
              <TrendingUp size={14} /> Salary processed for {slip.month}
            </p>
          </div>
          <div className="space-y-3">
             <div className="flex justify-between text-sm border-b border-gray-700 pb-2">
               <span className="text-gray-400">Basic Salary</span>
               <span className="text-white font-mono">{formatINR(slip.basicSalary)}</span>
             </div>
             <div className="flex justify-between text-sm border-b border-gray-700 pb-2">
               <span className="text-gray-400">House Allowance</span>
               <span className="text-white font-mono">+{formatINR(slip.houseAllowance)}</span>
             </div>
             <div className="flex justify-between text-sm border-b border-gray-700 pb-2">
               <span className="text-gray-400">Tax Deductions</span>
               <span className="text-red-400 font-mono">-{formatINR(slip.taxDeductions)}</span>
             </div>
             <div className="flex justify-between text-sm pb-2">
               <span className="text-gray-400">Health Insurance</span>
               <span className="text-red-400 font-mono">-{formatINR(slip.healthInsurance)}</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#222] border border-gray-800 rounded-xl p-6">
          <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
            <AlertCircle size={18} className="text-orange-400" /> Bonuses & Penalties
          </h4>
          <div className="space-y-4">
            <div className="bg-green-500/5 border border-green-500/10 p-3 rounded-lg flex justify-between items-center">
              <div>
                <p className="text-green-400 text-sm font-medium">Performance Bonus</p>
                <p className="text-gray-500 text-xs">Q3 High Performance</p>
              </div>
              <span className="text-green-400 font-mono text-sm">+{formatINR(slip.performanceBonus)}</span>
            </div>
             <div className="bg-red-500/5 border border-red-500/10 p-3 rounded-lg flex justify-between items-center">
              <div>
                <p className="text-red-400 text-sm font-medium">Late Penalty</p>
                <p className="text-gray-500 text-xs">3 Late arrivals {'>'} 15mins</p>
              </div>
              <span className="text-red-400 font-mono text-sm">-{formatINR(slip.latePenalty)}</span>
            </div>
          </div>
        </div>

        <div className="bg-[#222] border border-gray-800 rounded-xl p-6">
           <h4 className="text-white font-semibold mb-4">Payment Information</h4>
           <div className="space-y-4 text-sm">
             <div>
               <p className="text-gray-500 text-xs">Bank Name</p>
               <p className="text-white">{slip.bankName}</p>
             </div>
             <div>
               <p className="text-gray-500 text-xs">Account Number</p>
               <p className="text-white font-mono">{slip.accountNumber}</p>
             </div>
             <div>
               <p className="text-gray-500 text-xs">Payment Date</p>
               <p className="text-white">{slip.paymentDate}</p>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Payroll;
