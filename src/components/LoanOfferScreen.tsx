import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, TrendingUp, DollarSign, Wallet, CalendarDays, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LoanTier } from '../types';
import { formatKES, getTierLimits, calculateLoanDetails } from '../utils';
import { useApp } from '../context/AppContext';

export default function LoanOfferScreen() {
  const navigate = useNavigate();
  const { loanDetails, setLoanDetails, confirmLoanOffer } = useApp();

  const activeTier = loanDetails.tier;
  const limits = getTierLimits(activeTier);

  const handleTierChange = (tier: LoanTier) => {
    const defaultLimits = getTierLimits(tier);
    const updated = calculateLoanDetails(tier, defaultLimits.default);
    setLoanDetails(updated);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    const updated = calculateLoanDetails(activeTier, val);
    setLoanDetails(updated);
  };

  return (
    <div className="flex flex-col justify-between w-full h-full bg-slate-50 overflow-y-auto no-scrollbar font-sans">
      <div className="p-6 space-y-6">
        {/* Title Block */}
        <div className="space-y-1 text-center mt-2">
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            OFFER APPROVED 🎉
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-2">
            Your Wahi Loan Offer
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Customize your loan size below. Pay fee to instantly disburse.
          </p>
        </div>

        {/* Tier Selector */}
        <div className="space-y-2">
          <label className="text-xs font-extrabold text-slate-600 tracking-wider uppercase block">
            Select Loan Size Tier
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: LoanTier.SMALL, label: 'Small', range: '1.5k - 4.5k' },
              { id: LoanTier.MEDIUM, label: 'Medium', range: '5k - 10k' },
              { id: LoanTier.LARGE, label: 'Large', range: '11k - 25k' },
            ].map((tier) => (
              <button
                key={tier.id}
                onClick={() => handleTierChange(tier.id)}
                className={`p-3 rounded-2xl flex flex-col items-center justify-center transition-all border text-center cursor-pointer ${
                  activeTier === tier.id
                    ? 'bg-[#006853] text-white border-[#006853] shadow-md shadow-emerald-900/10'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                }`}
              >
                <span className="text-xs font-bold">{tier.label}</span>
                <span
                  className={`text-[9px] font-medium mt-0.5 ${
                    activeTier === tier.id ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {tier.range}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Amount Slider */}
        <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center text-xs font-bold text-slate-600">
            <span>Repayment: {limits.periodDays} days</span>
            <span className="text-[#006853] font-mono">
              Interest: {(limits.interestRate * 100).toFixed(0)}%
            </span>
          </div>

          <div className="relative pt-1">
            <input
              type="range"
              min={limits.min}
              max={limits.max}
              step={500}
              value={loanDetails.principalAmount}
              onChange={handleSliderChange}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#006853] focus:outline-none focus:ring-2 focus:ring-[#006853]"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5 font-mono">
              <span>{formatKES(limits.min)}</span>
              <span className="text-[#006853] px-1.5 py-0.5 bg-emerald-50 rounded border border-emerald-100">
                Current: {formatKES(loanDetails.principalAmount)}
              </span>
              <span>{formatKES(limits.max)}</span>
            </div>
          </div>
        </div>

        {/* Three Card Breakdown Grid */}
        <div className="grid grid-cols-1 gap-3">
          {/* Card 1: Principal qualified size */}
          <div className="p-4 bg-white rounded-2xl border border-slate-150 shadow-xs flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-[#006853]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Approved Principal
                </span>
                <span className="text-xs text-slate-500">Total amount to borrow</span>
              </div>
            </div>
            <span className="text-xl font-extrabold text-[#006853] font-mono">
              {formatKES(loanDetails.principalAmount)}
            </span>
          </div>

          {/* Card 2: Activation fee (10%) */}
          <div className="p-4 bg-white rounded-2xl border border-slate-150 shadow-xs flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Activation Fee
                  </span>
                  <HelpCircle className="w-3 h-3 text-slate-400 cursor-help" title="Standard 10% underwriting cost" />
                </div>
                <span className="text-xs text-orange-600 font-bold">10% of Principal</span>
              </div>
            </div>
            <span className="text-xl font-extrabold text-orange-600 font-mono">
              {formatKES(loanDetails.activationFee)}
            </span>
          </div>

          {/* Card 3: You Receive Net amount */}
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-850 shadow-md flex items-center justify-between text-white">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-emerald-100 tracking-wider">
                  You Receive
                </span>
                <span className="text-xs text-slate-400">Net payout to M-Pesa</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-white font-mono">
                {formatKES(loanDetails.netDisbursed)}
              </span>
            </div>
          </div>
        </div>

        {/* Warning Badge: Unrefundable activation fee */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1.5 shadow-xs">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Activation Warning
            </span>
          </div>
          <p className="text-xs font-medium text-amber-700/90 leading-relaxed">
            ⚠️ The KES {loanDetails.activationFee} activation fee is non-refundable. Fee proceeds go to transaction verification and risk underwriting on M-Pesa.
          </p>
        </div>

        {/* Extra Information details */}
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
          <div className="flex items-center space-x-1.5">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            <span>Repay by: {loanDetails.dueDate}</span>
          </div>
          <span>Late fee: {formatKES(loanDetails.lateFee)}</span>
        </div>
      </div>

      {/* Primary CTA container */}
      <div className="p-6 bg-white border-t border-slate-100 shadow-xl">
        <button
          onClick={async () => {
            await confirmLoanOffer();
            navigate('/payment');
          }}
          id="proceed-activation-btn"
          className="w-full py-4 rounded-2xl text-white font-bold bg-[#006853] hover:bg-[#005240] active:scale-[0.98] transition-all shadow-lg text-center cursor-pointer"
        >
          Confirm Offer
        </button>
      </div>
    </div>
  );
}
