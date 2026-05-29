import { useLocation, useNavigate } from 'react-router-dom';
import { AppScreen, LoanTier, StatementStatus, PaymentStatus } from '../types';
import { Smartphone, RefreshCw, Zap, Sliders, ChevronRight, Award } from 'lucide-react';
import { calculateLoanDetails } from '../utils';
import { useApp } from '../context/AppContext';

export default function SimulateControls() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    setLoanDetails,
    setStatementStatus,
    forceAppState,
    resetAllState
  } = useApp();

  // Determine current screen from the current URL path
  const getActiveScreen = (): AppScreen => {
    switch (location.pathname) {
      case '/':
        return AppScreen.SPLASH;
      case '/onboarding':
        return AppScreen.ONBOARDING;
      case '/upload':
        return AppScreen.STATEMENT_UPLOAD;
      case '/offer':
        return AppScreen.LOAN_OFFER;
      case '/payment':
        return AppScreen.PAYMENT;
      case '/success':
        return AppScreen.SUCCESS;
      default:
        return AppScreen.SPLASH;
    }
  };

  const currentScreen = getActiveScreen();

  const routeForScreen = (screen: AppScreen): string => {
    switch (screen) {
      case AppScreen.SPLASH:
        return '/';
      case AppScreen.ONBOARDING:
        return '/onboarding';
      case AppScreen.STATEMENT_UPLOAD:
        return '/upload';
      case AppScreen.LOAN_OFFER:
        return '/offer';
      case AppScreen.PAYMENT:
        return '/payment';
      case AppScreen.SUCCESS:
        return '/success';
      default:
        return '/';
    }
  };

  const screensList = [
    { id: AppScreen.SPLASH, label: '1. Splash screen', desc: 'Logo & Tagline' },
    { id: AppScreen.ONBOARDING, label: '2. Onboarding slides', desc: 'Promo Carousel' },
    { id: AppScreen.STATEMENT_UPLOAD, label: '3. M-Pesa Upload', desc: 'Copy shortcode/Paste SMS' },
    { id: AppScreen.LOAN_OFFER, label: '4. Offer & Slider', desc: 'Amount & Tier selector' },
    { id: AppScreen.PAYMENT, label: '5. STK Push Payment', desc: 'PIN authorization overlay' },
    { id: AppScreen.SUCCESS, label: '6. Approved & Repay', desc: 'Lipa na M-Pesa details' },
  ];

  // Adjust credit limit
  const handleSetTierLimit = (amount: number) => {
    let targetTier = LoanTier.MEDIUM;
    if (amount <= 4500) {
      targetTier = LoanTier.SMALL;
    } else if (amount >= 11000) {
      targetTier = LoanTier.LARGE;
    }

    const updated = calculateLoanDetails(targetTier, amount);
    setLoanDetails(updated);

    // If on statement upload view, promote status so user can proceed
    if (location.pathname === '/upload') {
      setStatementStatus(StatementStatus.ANALYZED);
    }

    // Quick indicator toast
    alert(`Sandbox: Approved principal limit updated to KES ${amount.toLocaleString()} (${targetTier} Tier)`);
  };

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-2xl h-full flex flex-col justify-between font-sans">
      <div className="space-y-5">
        
        {/* Header Title */}
        <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-800">
          <Sliders className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-extrabold text-white tracking-wide uppercase">Wahi Dev Sandbox</h3>
            <p className="text-[10px] text-slate-400 font-medium">Interactive tester console</p>
          </div>
        </div>

        {/* Screen Quick Jump Navigation buttons */}
        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            🚀 QUICK-JUMP SCREEN SIMULATOR (1 TO 6)
          </span>
          <div className="grid grid-cols-1 gap-1.5">
            {screensList.map((screen) => {
              const isActive = currentScreen === screen.id;
              return (
                <button
                  key={screen.id}
                  onClick={() => navigate(routeForScreen(screen.id))}
                  id={`sandbox-jump-${screen.id.toLowerCase()}`}
                  className={`flex items-center justify-between p-2.5 rounded-xl text-left border transition-all text-xs cursor-pointer ${
                    isActive
                      ? 'bg-[#006853] text-white border-[#006853] shadow-md shadow-emerald-900/10'
                      : 'bg-slate-950 border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div>
                    <span className="font-bold block">{screen.label}</span>
                    <span className="text-[9px] text-slate-400 leading-none">{screen.desc}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Credit ratings simulator */}
        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            📈 PRE-APPROVED CREDIT ADJUSTER
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Low (KES 3,500)', amount: 3500, style: 'border-orange-500/30 hover:border-orange-500/50' },
              { label: 'Standard (KES 8,000)', amount: 8000, style: 'border-teal-500/30 hover:border-teal-500/50' },
              { label: 'Premium (KES 15,000)', amount: 15000, style: 'border-[#00E676]/30 hover:border-[#00E676]/50' },
              { label: 'Maximum (KES 25,000)', amount: 25000, style: 'border-[#00E676]/50 hover:border-emerald-400' },
            ].map((cfg) => (
              <button
                key={cfg.label}
                onClick={() => handleSetTierLimit(cfg.amount)}
                id={`sandbox-credit-${cfg.amount}`}
                className={`py-2 px-2 rounded-xl text-[10px] font-semibold bg-slate-950 border border-slate-800 flex items-center justify-center space-x-1 transition-all hover:bg-slate-850 cursor-pointer text-center ${cfg.style}`}
              >
                <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{cfg.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Shortcuts / Fast simulation scenarios */}
        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            ⚡ QUICK SCENARIO TRIGGERS
          </span>
          <div className="grid grid-cols-1 gap-1.5 text-[10px] font-bold">
            <button
              onClick={() => {
                navigate('/payment');
                forceAppState({
                  paymentStatus: PaymentStatus.WAITING_FOR_PROMPT,
                  stkPushSecondsLeft: 0, // Immediately trigger STK passcode prompt
                });
              }}
              className="py-2.5 px-3 bg-slate-950 border border-slate-800 text-left hover:border-emerald-500/30 rounded-xl transition-all flex items-center justify-between text-amber-400 cursor-pointer"
            >
              <span>Instant STK M-Pesa Pinprompt</span>
              <Zap className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              onClick={() => {
                navigate('/upload');
                forceAppState({
                  statementStatus: StatementStatus.ANALYZED,
                  pastedSmsText: 'PKO9UIE23K Confirmed. Received KES 45,000.00 salary credit from Wahi.',
                });
              }}
              className="py-2.5 px-3 bg-slate-950 border border-slate-800 text-left hover:border-emerald-500/30 rounded-xl transition-all flex items-center justify-between text-teal-300 cursor-pointer"
            >
              <span>Set Statement Upload = Analyzed</span>
              <Zap className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>

      </div>

      {/* Reset System Footer */}
      <div className="pt-4 border-t border-slate-800">
        <button
          onClick={resetAllState}
          id="sandbox-reset-btn"
          className="w-full py-3 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition-all border border-slate-800 flex items-center justify-center space-x-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reset applet & state</span>
        </button>
      </div>
    </div>
  );
}
