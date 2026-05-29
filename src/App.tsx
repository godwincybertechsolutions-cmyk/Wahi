import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext';

// Import split screen screens
import SplashScreen from './components/SplashScreen';
import OnboardingScreen from './components/OnboardingScreen';
import StatementUploadScreen from './components/StatementUploadScreen';
import LoanOfferScreen from './components/LoanOfferScreen';
import ActivationPaymentScreen from './components/ActivationPaymentScreen';
import SuccessConfirmationScreen from './components/SuccessConfirmationScreen';
import SimulateControls from './components/SimulateControls';

// Import design icons
import { Signal, Wifi, Battery, Landmark, ShieldCheck, RefreshCcw } from 'lucide-react';

export default function App() {
  const { systemTime, resetAllState } = useApp();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans selection:bg-[#00E676] selection:text-slate-900">
      
      {/* Top Banner Branding / Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#006853] to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-950/20">
            <Landmark className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-white flex items-center space-x-1.5">
              <span>Wahi Premium Client</span>
              <span className="text-[10px] uppercase font-mono font-bold text-[#00E676] bg-emerald-900/40 px-2 py-0.5 rounded border border-emerald-500/20">
                STABLE
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">M-Pesa Microloans & Secure Underwriting Platform</p>
          </div>
        </div>

        {/* Desktop Quick Reset utility */}
        <div className="hidden md:flex items-center space-x-3 text-xs text-slate-400">
          <div className="flex items-center space-x-1.5 bg-slate-900/60 pl-3 pr-4 py-1.5 rounded-full border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-[#00E676]" />
            <span className="font-medium">Safaricom Secure Sandbox Connected</span>
          </div>

          <button
            onClick={resetAllState}
            className="flex items-center space-x-1 hover:text-white transition-colors bg-slate-900/60 px-3.5 py-1.5 rounded-full border border-slate-800 cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Split layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center">
        
        {/* Left Hand: High Fidelity iPhone Mockup Wrapper (spanning 6 cols) */}
        <div className="col-span-1 lg:col-span-7 flex flex-col items-center justify-center">
          
          {/* Smartphone device chrome frame wrapper */}
          <div className="relative w-full max-w-[385px] h-[780px] bg-slate-950 rounded-[48px] shadow-3xl pointer-events-auto border-[11px] border-slate-900 flex flex-col overflow-hidden ring-4 ring-slate-900/20">
            
            {/* Glossy glare aesthetic stripe overlay */}
            <div className="absolute inset-y-0 right-0 w-2.5 bg-white/2 pointer-events-none rounded-r-[37px]" />
            
            {/* Top Speaker ear piece + selfie notch layout banner */}
            <div className="absolute top-0 inset-x-0 h-8 flex justify-center items-center z-50 pointer-events-none">
              <div className="w-28 h-4.5 bg-slate-900 rounded-b-2xl flex items-center justify-between px-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#111] border border-slate-800" /> {/* Lens */}
                <div className="w-10 h-1.5 bg-slate-800 rounded-full" /> {/* Ear bar */}
              </div>
            </div>

            {/* Simulated Phone OS Status Bar info */}
            <div className="h-10 bg-slate-50 border-b border-slate-100 flex items-end justify-between px-6 pb-1.5 shrink-0 z-40 text-slate-800 select-none">
              <span className="text-xs font-black font-mono tracking-tight">{systemTime}</span>
              
              <div className="flex items-center space-x-1.5 text-xs text-slate-800">
                <Signal className="w-3.5 h-3.5" />
                <Wifi className="w-3.5 h-3.5" />
                <div className="flex items-center space-x-0.5">
                  <Battery className="w-4 h-4 text-slate-800 shrink-0" />
                  <span className="text-[10px] font-bold font-mono">92%</span>
                </div>
              </div>
            </div>

            {/* Display screen dynamic frame contents */}
            <div className="flex-1 w-full h-full relative overflow-hidden bg-white select-none">
              <Routes>
                <Route path="/" element={<SplashScreen />} />
                <Route path="/onboarding" element={<OnboardingScreen />} />
                <Route path="/upload" element={<StatementUploadScreen />} />
                <Route path="/offer" element={<LoanOfferScreen />} />
                <Route path="/payment" element={<ActivationPaymentScreen />} />
                <Route path="/success" element={<SuccessConfirmationScreen />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>

            {/* Simulated Bottom Home indicator bar */}
            <div className="h-6 bg-white flex justify-center items-center shrink-0 z-40 pointer-events-none">
              <div className="h-1 w-32 bg-slate-300 rounded-full" />
            </div>

          </div>

          <p className="text-xs text-slate-500 font-medium mt-4 tracking-wide block md:hidden max-w-xs text-center leading-relaxed">
            Drag files, copy codes, or slide limits. Scroll down to select sandbox options.
          </p>
        </div>

        {/* Right Hand: Sandbox Controller Console panel (spanning 5 cols) */}
        <div className="col-span-1 lg:col-span-5 h-full max-w-lg lg:max-w-none w-full mx-auto">
          <SimulateControls />
        </div>

      </main>

      {/* Footer system details */}
      <footer className="border-t border-slate-900 py-4 px-6 text-center text-[11px] text-slate-600 font-medium shrink-0 flex flex-col md:flex-row shadow-2xl bg-slate-950 items-center justify-between">
        <span>© 2026 Wahi Technology Kenya Ltd. All rights regulated.</span>
        <span className="flex items-center space-x-1.5 mt-1.5 md:mt-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>STK Service Provider Port 3000 Secured</span>
        </span>
      </footer>

    </div>
  );
}
