import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Smartphone, RefreshCw, SmartphoneIcon, ShieldAlert, CheckCircle2, CircleDollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PaymentStatus } from '../types';
import { formatKES } from '../utils';
import { useApp } from '../context/AppContext';

export default function ActivationPaymentScreen() {
  const navigate = useNavigate();
  const {
    userPhone,
    setUserPhone,
    loanDetails,
    paymentStatus,
    setPaymentStatus,
    stkPushSecondsLeft,
    setStkPushSecondsLeft,
    initializeSession,
    submitPaymentPin
  } = useApp();

  const [phoneInput, setPhoneInput] = useState(userPhone);
  const [mpesaPin, setMpesaPin] = useState('');
  const [showStkModal, setShowStkModal] = useState(false);
  const [pinError, setPinError] = useState('');

  // Auto-decrement counter when waiting for STK prompt
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (paymentStatus === PaymentStatus.WAITING_FOR_PROMPT && stkPushSecondsLeft > 0) {
      timer = setInterval(() => {
        setStkPushSecondsLeft(stkPushSecondsLeft - 1);
      }, 1000);
    } else if (stkPushSecondsLeft === 0 && paymentStatus === PaymentStatus.WAITING_FOR_PROMPT) {
      // Timeout simulating autoSTK pop
      setShowStkModal(true);
    }
    return () => clearInterval(timer);
  }, [paymentStatus, stkPushSecondsLeft, setStkPushSecondsLeft]);

  const handleStartPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput || phoneInput.length < 9) {
      return;
    }
    setUserPhone(phoneInput);
    await initializeSession(phoneInput);
    
    setPaymentStatus(PaymentStatus.WAITING_FOR_PROMPT);
    setStkPushSecondsLeft(3); // Start 3-second countdown before STK modal is triggered
    setPinError('');
    setMpesaPin('');
  };

  const handleSimulatePinSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mpesaPin.length !== 4) {
      setPinError('M-Pesa PIN must be exactly 4 digits');
      return;
    }

    setShowStkModal(false);
    try {
      // Call context handler. Global polling will automatically transition statuses and navigate to success.
      await submitPaymentPin(mpesaPin);
    } catch (err) {
      console.error('PIN simulation error:', err);
    }
  };

  const formattedMaskedPhone = () => {
    const clean = phoneInput.replace(/\D/g, '');
    if (clean.length >= 9) {
      const last4 = clean.slice(-4);
      return `07*** ***${last4}`;
    }
    return phoneInput;
  };

  return (
    <div className="flex flex-col justify-between w-full h-full bg-slate-50 overflow-y-auto no-scrollbar font-sans relative">
      <div className="p-6 space-y-6">
        {/* Title Block */}
        <div className="space-y-1.5 text-center mt-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
            STEP 5: SECURE PAYMENT
          </span>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Activation Payment
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Authorization requested via secure M-Pesa STK Push.
          </p>
        </div>

        {/* Bill summary credit receipt widget */}
        <div className="p-5 bg-[#006853] text-white rounded-2xl shadow-md border border-emerald-500/10 space-y-4">
          <div className="flex justify-between items-center text-xs font-bold text-emerald-300">
            <span>WAHI PAYOUT PORTAL</span>
            <span className="px-2 py-0.5 bg-white/10 rounded">STK PUSH</span>
          </div>
          
          <div className="space-y-1 text-center py-2">
            <p className="text-xs text-emerald-100 font-medium">M-Pesa Activation Fee</p>
            <h3 className="text-3xl font-extrabold font-mono tracking-tight text-white">
              {formatKES(loanDetails.activationFee)}
            </h3>
            <p className="text-[10px] text-[#00E676] font-medium mt-1">
              Qualified borrowing limit: {formatKES(loanDetails.principalAmount)}
            </p>
          </div>

          <div className="border-t border-white/15 pt-3 flex justify-between items-center text-xs font-medium">
            <span className="text-emerald-200">Payment Channel</span>
            <span className="text-white font-bold flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
              <span>Safaricom M-Pesa</span>
            </span>
          </div>
        </div>

        {/* Status indicator tracker widget */}
        <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Payment status</span>
            <span
              className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${
                paymentStatus === PaymentStatus.IDLE
                  ? 'bg-slate-100 text-slate-500'
                  : paymentStatus === PaymentStatus.WAITING_FOR_PROMPT
                  ? 'bg-amber-100 text-amber-700 animate-pulse'
                  : paymentStatus === PaymentStatus.PAID
                  ? 'bg-teal-100 text-teal-800 font-semibold'
                  : 'bg-emerald-100 text-emerald-800 animate-pulse'
              }`}
            >
              {paymentStatus === PaymentStatus.IDLE
                ? 'Awaiting initiate'
                : paymentStatus === PaymentStatus.WAITING_FOR_PROMPT
                ? 'Prompting STK...'
                : paymentStatus === PaymentStatus.PAID
                ? 'Authenticated!'
                : 'Disbursing cash... 💸'}
            </span>
          </div>

          {/* Detailed step trackers */}
          {paymentStatus !== PaymentStatus.IDLE && (
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-500">
                  {paymentStatus === PaymentStatus.WAITING_FOR_PROMPT
                    ? `Auto-triggering STK widget on your phone ...`
                    : paymentStatus === PaymentStatus.PAID
                    ? 'Payment verified. Depositing funds now.'
                    : 'Dispatching KES ' + loanDetails.netDisbursed + ' to M-Pesa account'}
                </span>
                {paymentStatus === PaymentStatus.WAITING_FOR_PROMPT && (
                  <span className="text-[#006853] font-bold font-mono">
                    {stkPushSecondsLeft}s
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    paymentStatus === PaymentStatus.WAITING_FOR_PROMPT
                      ? 'w-[40%] bg-amber-500'
                      : paymentStatus === PaymentStatus.PAID
                      ? 'w-[80%] bg-teal-500'
                      : 'w-full bg-emerald-500'
                  }`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Input Form for prepopulated phone */}
        {paymentStatus === PaymentStatus.IDLE && (
          <form onSubmit={handleStartPayment} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-slate-700 tracking-wider uppercase block">
                Confirm M-Pesa Recipient Number
              </label>
              <div className="relative">
                <Smartphone className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="E.g. 0722 000 000"
                  maxLength={11}
                  className="w-full pl-11 pr-24 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold shadow-xs focus:ring-2 focus:ring-[#006853] focus:outline-none"
                />
                <span className="absolute right-4 top-4 text-[10px] font-bold text-slate-400 uppercase">
                  ACTIVE LOANEE
                </span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-amber-800 text-[11px] leading-relaxed flex items-start space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Please confirm the last 4 digits (<strong>***{phoneInput.slice(-4) || 'xxxx'}</strong>) are correct. M-Pesa disbursement cannot be reversed once finalized.
              </span>
            </div>

            <button
              type="submit"
              id="pay-activation-btn"
              className="w-full flex items-center justify-center space-x-2 py-4 rounded-2xl text-white font-bold bg-[#006853] hover:bg-[#005240] transition-all shadow-md active:scale-[0.98] cursor-pointer"
            >
              <Lock className="w-4 h-4 text-[#00E676]" />
              <span>Pay {formatKES(loanDetails.activationFee)} to activate loan</span>
            </button>
          </form>
        )}

        {/* Waiting prompt with simulate option */}
        {paymentStatus === PaymentStatus.WAITING_FOR_PROMPT && (
          <div className="text-center p-6 bg-amber-500/5 rounded-2xl border border-dashed border-amber-200 space-y-3">
            <RefreshCw className="w-8 h-8 text-amber-600 animate-spin mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">Prompting Secure STK Box...</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Please check your phone screen for the Safaricom M-Pesa payment prompt. Enter your M-Pesa PIN to finalize the KES {loanDetails.activationFee} activation.
            </p>
            <button
              onClick={() => setShowStkModal(true)}
              className="mt-2 text-xs font-bold text-[#006853] bg-teal-50 border border-teal-200 px-4 py-2 rounded-xl hover:bg-teal-100 transition-colors cursor-pointer"
            >
              Simulate STK Push Screen
            </button>
          </div>
        )}

        {/* Processing paid statuses */}
        {(paymentStatus === PaymentStatus.PAID || paymentStatus === PaymentStatus.DISBURSING) && (
          <div className="text-center p-6 bg-emerald-500/5 rounded-2xl border border-dashed border-emerald-200 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto animate-bounce" />
            <h4 className="text-sm font-bold text-slate-800 text-center">
              {paymentStatus === PaymentStatus.PAID
                ? 'Activation Fee Confirmed 🎉'
                : 'Initiating M-Pesa Credit Transfer...'}
            </h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto text-center">
              We are disbursing KES {loanDetails.netDisbursed} directly to M-Pesa Safaricom. Keep this page open.
            </p>
          </div>
        )}
      </div>

      {/* Simulated Safaricom M-Pesa Interactive Over-the-air prompt Modal */}
      <AnimatePresence>
        {showStkModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="w-full max-w-xs bg-slate-900 border border-slate-700 text-white rounded-3xl p-5 shadow-2xl relative overflow-hidden font-mono"
            >
              {/* Safaricom Branding Bar */}
              <div className="flex justify-between items-center text-[10px] text-emerald-400 font-bold border-b border-white/10 pb-2 mb-3">
                <span>SAFARICOM M-PESA</span>
                <span className="text-[9px] bg-emerald-500/20 px-1 py-0.5 rounded text-white font-mono">
                  ACTIVE SECURE
                </span>
              </div>

              {/* STK message prompt text */}
              <p className="text-xs text-slate-100 font-medium leading-relaxed mb-4">
                Do you want to pay KES {loanDetails.activationFee} to WAHI LENDING for App ID {Math.floor(100000 + Math.random() * 900000)}?
              </p>

              <form onSubmit={handleSimulatePinSubmission} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-400 block">
                    Enter M-Pesa PIN
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={mpesaPin}
                    onChange={(e) => setMpesaPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-center text-xl tracking-[0.4em] font-bold text-emerald-400 focus:outline-none focus:border-[#00E676]"
                    autoFocus
                  />
                  {pinError && (
                    <span className="text-[10px] text-red-400 block text-center font-bold">
                      {pinError}
                    </span>
                  )}
                  <span className="text-[9px] text-slate-500 block text-center mt-1">
                    🔒 Enter any 4 digit code (e.g. 1234)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-bold pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowStkModal(false);
                      setPaymentStatus(PaymentStatus.IDLE);
                    }}
                    className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Send PIN
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
