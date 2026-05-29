import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, Share2, Calendar, ShieldAlert, ArrowRight, ExternalLink, HelpCircle, Smartphone, Sparkles, X, ChevronRight, Check } from 'lucide-react';
import { formatKES } from '../utils';
import { useApp } from '../context/AppContext';

export default function SuccessConfirmationScreen() {
  const { loanDetails, userPhone, resetAllState } = useApp();
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [shared, setShared] = useState(false);


  const formattedMaskedPhone = () => {
    const clean = userPhone.replace(/\D/g, '');
    if (clean.length >= 9) {
      return `07*** ***${clean.slice(-4)}`;
    }
    return userPhone || '0722 000 000';
  };

  const handleShare = () => {
    setShared(true);
    setTimeout(() => setShared(false), 2500);
  };

  // Build simulated breakdown schedules
  const totalRepayment = Math.round(loanDetails.principalAmount * (1 + loanDetails.interestRate));
  const interestAmount = totalRepayment - loanDetails.principalAmount;

  return (
    <div className="flex flex-col justify-between w-full h-full bg-slate-50 overflow-y-auto no-scrollbar font-sans relative">
      <div className="p-6 space-y-6">
        
        {/* Animated Check Block */}
        <div className="flex flex-col items-center text-center space-y-3 mt-4">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-lg shadow-emerald-700/10 border border-emerald-200"
          >
            <motion.svg
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="w-8 h-8 stroke-current stroke-3 flex"
              fill="none"
              viewBox="0 0 24 24"
            >
              <polyline points="20 6 9 17 4 12" />
            </motion.svg>
          </motion.div>

          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Loan Approved!
            </h2>
            <p className="text-xs font-semibold text-emerald-600 flex items-center justify-center space-x-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CASH CREDITED INSTANTLY</span>
            </p>
          </div>
        </div>

        {/* M-Pesa credited banner */}
        <div className="p-4 bg-white rounded-2xl border border-slate-150 shadow-xs space-y-3">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-[#006853]">
                <Smartphone className="w-4.5 h-4.5" />
              </div>
              <span className="text-xs font-bold text-slate-800">DISBURSED DETAILS</span>
            </div>
            <span className="text-[10px] uppercase font-mono font-bold text-emerald-600 px-2 py-0.5 bg-emerald-50 rounded">
              SUCCESS
            </span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-xs text-slate-500 font-medium">Credited to</span>
            <span className="text-xs font-mono font-bold text-slate-800">{formattedMaskedPhone()} (M-Pesa)</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-xs text-slate-500 font-medium">Net Disbursed</span>
            <span className="text-base font-extrabold text-slate-900 font-mono">
              {formatKES(loanDetails.netDisbursed)}
            </span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-xs text-slate-500 font-medium">Account limit</span>
            <span className="text-xs font-mono font-bold text-slate-700">
              {formatKES(loanDetails.principalAmount)}
            </span>
          </div>
        </div>

        {/* Repayment Details */}
        <div className="p-4 bg-white rounded-2xl border border-slate-150 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-[#006853]">
            <Calendar className="w-4.5 h-4.5" />
            <h3 className="text-xs font-extrabold tracking-wider uppercase">Repayment Terms</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/70">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Repayment Due</p>
              <p className="text-xs font-extrabold text-slate-800 font-mono mt-0.5">{loanDetails.dueDate}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/70">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Total to repay</p>
              <p className="text-xs font-extrabold text-[#006853] font-mono mt-0.5">{formatKES(totalRepayment)}</p>
            </div>
          </div>

          <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-orange-50/75 border border-orange-100 text-orange-850">
            <ShieldAlert className="w-4.5 h-4.5 text-orange-600 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-normal font-medium text-orange-800">
              <strong>Late Fee applied:</strong> {formatKES(loanDetails.lateFee)} penalty is enforced if paid after the 3-day grace period. Late payments can hurt your CRB score.
            </div>
          </div>
        </div>

        {/* Action button options */}
        <div className="grid grid-cols-1 gap-2.5">
          <button
            onClick={() => setShowPlanModal(true)}
            className="w-full py-3 bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
          >
            <span>View repayment plan</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleShare}
            className="w-full py-3 bg-[#006853]/5 text-[#006853] hover:bg-[#006853]/10 border border-[#006853]/15 font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            {shared ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Share Wahi & Earn points</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Play again footer button */}
      <div className="p-6 bg-white border-t border-slate-100 shadow-xl">
        <button
          onClick={resetAllState}
          className="w-full py-4 rounded-2xl text-white font-bold bg-[#006853] hover:bg-[#005240] transition-all flex items-center justify-center space-x-2 shadow-md cursor-pointer"
        >
          <span>Calculate another loan limit</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
        </button>
      </div>

      {/* Plan modal */}
      <AnimatePresence>
        {showPlanModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 z-50 flex items-end justify-center"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-full bg-white rounded-t-3xl max-h-[85%] overflow-y-auto p-6 space-y-5 shadow-2xl pb-10"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <span className="text-sm font-bold text-slate-900 uppercase tracking-wide">Repayment Schedule</span>
                <button
                  onClick={() => setShowPlanModal(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              {/* Installment breakdown card */}
              <div className="space-y-4 text-slate-800">
                <p className="text-xs text-slate-500 font-medium">
                  We allow multiple partial payments anytime before the due date. Pay directly using Wahi Paybill 22444.
                </p>

                <div className="space-y-2.5">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800">Principal borrowing</span>
                    </div>
                    <span className="font-mono font-semibold">{formatKES(loanDetails.principalAmount)}</span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800">Wahi Loan Interest ({(loanDetails.interestRate*100).toFixed(0)}%)</span>
                    </div>
                    <span className="font-mono font-semibold text-teal-700">+{formatKES(interestAmount)}</span>
                  </div>

                  <div className="p-3.5 bg-slate-900 rounded-xl text-white flex justify-between items-center text-xs font-bold">
                    <span>Total Outstanding Repayable</span>
                    <span className="font-mono">{formatKES(totalRepayment)}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">How to Repay manual:</h4>
                  <ol className="list-decimal list-inside text-xs text-slate-600 font-medium space-y-1.5 leading-relaxed bg-amber-500/5 p-3 rounded-xl border border-amber-200/50">
                    <li>Go to M-PESA menu, choose Lipa na M-Pesa</li>
                    <li>Select Paybill, enter business number <strong>22444</strong></li>
                    <li>Use your phone number as Account: <strong>{userPhone}</strong></li>
                    <li>Enter amount: <strong>{formatKES(totalRepayment)}</strong> and M-Pesa PIN</li>
                  </ol>
                </div>
              </div>

              <button
                onClick={() => setShowPlanModal(false)}
                className="w-full py-4 text-center text-xs font-bold bg-[#006853] hover:bg-[#005240] text-white rounded-xl transition-all cursor-pointer shadow-md mt-4"
              >
                Close breakdown
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
