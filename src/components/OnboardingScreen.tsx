import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, ShieldCheck, CreditCard, Lock, FileText, ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const { onboardingIndex, setOnboardingIndex } = useApp();

  const slides = [
    {
      title: 'Submit Statement',
      description: 'Easily submit or forward your M-Pesa statements or SMS receipts. We analyze transactions to build your pre-approved credit rating.',
      illustration: (
        <div className="relative flex items-center justify-center w-full h-48 bg-gradient-to-tr from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100 overflow-hidden">
          {/* Animated SMS Cards */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="absolute left-6 top-6 bg-white border border-gray-100 p-3 rounded-2xl shadow-md max-w-[180px]"
          >
            <div className="flex items-center space-y-1 flex-col">
              <span className="text-[10px] text-emerald-600 font-bold self-start">M-PESA CONFIRMED</span>
              <p className="text-[9px] text-gray-500 leading-tight">
                You received KES 8,000.00 from Wahi Lending...
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="absolute right-4 bottom-6 bg-[#006853] text-white p-3 rounded-2xl shadow-xl max-w-[200px]"
          >
            <div className="flex items-center space-x-2">
              <Smartphone className="w-5 h-5 text-[#00E676] shrink-0" />
              <div className="flex flex-col">
                <span className="text-[9px] text-[#00E676] font-bold">Wahi Analytics</span>
                <span className="text-[10px] font-medium">Auto-analyzing limit...</span>
              </div>
            </div>
          </motion.div>
          <div className="absolute inset-0 bg-radial-gradient from-transparent to-white/30 pointer-events-none" />
        </div>
      ),
    },
    {
      title: 'Get Loan Offer',
      description: 'View custom pre-approved limits, from small grocery bridges to large capital funds, with responsive interest tiers.',
      illustration: (
        <div className="relative flex items-center justify-center w-full h-48 bg-gradient-to-tr from-[#0F172A] to-[#1E293B] rounded-2xl overflow-hidden p-6 text-white border border-slate-700">
          <div className="absolute top-2 right-2 flex items-center space-x-1 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span className="text-[9px] font-bold text-emerald-300">PRE-APPROVED</span>
          </div>

          <div className="text-center space-y-2">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Your Qualified Limit</p>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 100 }}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl shadow-lg border border-emerald-400/40 inline-block"
            >
              <span className="text-3xl font-extrabold font-mono tracking-tight text-white">KES 15,000</span>
            </motion.div>
            <p className="text-[11px] text-emerald-400 font-medium">Active Limit based on M-Pesa health ✅</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Pay Activation Fee',
      description: 'Trigger a standard 10% activation fee via an instantaneous M-Pesa STK push. Once paid, your loan funds disburse in seconds.',
      illustration: (
        <div className="relative flex items-center justify-center w-full h-48 bg-gradient-to-tr from-amber-50 to-orange-50 rounded-2xl border border-amber-100 overflow-hidden">
          <div className="flex space-x-4 items-center">
            {/* Receipt Frame */}
            <motion.div
              initial={{ rotate: -5, y: 10 }}
              animate={{ rotate: -2, y: 0 }}
              className="bg-white border border-gray-100 p-4 rounded-xl shadow-lg flex flex-col items-center space-y-2 w-28"
            >
              <FileText className="w-6 h-6 text-amber-500" />
              <div className="h-1.5 w-16 bg-gray-200 rounded self-start" />
              <div className="h-1.5 w-12 bg-gray-200 rounded self-start" />
              <div className="h-2 w-20 bg-emerald-500 rounded" />
            </motion.div>

            {/* Lock Circle */}
            <motion.div
              initial={{ scale: 0.8, rotate: 15 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-14 h-14 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xl border-4 border-white"
            >
              <Lock className="w-6 h-6 text-white" />
            </motion.div>
          </div>
        </div>
      ),
    },
  ];

  const activeSlide = slides[onboardingIndex];

  const handleNext = () => {
    if (onboardingIndex < slides.length - 1) {
      setOnboardingIndex(onboardingIndex + 1);
    } else {
      navigate('/upload');
    }
  };

  const handleComplete = () => {
    navigate('/upload');
  };

  return (
    <div className="flex flex-col justify-between w-full h-full bg-slate-50 p-6 font-sans">
      {/* Header with Skip buttons */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 rounded-full bg-[#006853]" />
          <span className="text-xs font-bold text-slate-800 tracking-wider">WAHI PLATFORM</span>
        </div>
        
        {onboardingIndex < 2 ? (
          <button
            onClick={handleComplete}
            id="onboarding-skip-btn"
            className="text-xs font-semibold text-slate-400 hover:text-[#006853] transition-colors px-3 py-1.5 rounded-full hover:bg-slate-100"
          >
            Skip
          </button>
        ) : (
          <div className="w-8" />
        )}
      </div>

      {/* Slide Illustration and Description with animations */}
      <div className="my-auto space-y-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={onboardingIndex}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-6"
          >
            {activeSlide.illustration}

            <div className="space-y-2 mt-4">
              <span className="text-xs font-bold text-teal-600 tracking-wider uppercase">
                Slide {onboardingIndex + 1} of 3
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {activeSlide.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                {activeSlide.description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer controls: Slide Indicators + Next/Finish button */}
      <div className="space-y-6">
        {/* Dot Indicators */}
        <div className="flex space-x-1.5 justify-center">
          {slides.map((_, idx) => (
            <button
              key={idx}
              id={`onboarding-indicator-${idx}`}
              onClick={() => setOnboardingIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === onboardingIndex ? 'w-6 bg-[#006853]' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        {/* Action Button */}
        <button
          onClick={handleNext}
          id="onboarding-next-btn"
          className="w-full flex items-center justify-center space-x-2 py-4 px-6 rounded-2xl text-white font-bold bg-[#006853] hover:bg-[#005240] active:scale-[0.98] transition-all shadow-lg hover:shadow-xl shadow-emerald-900/10 cursor-pointer"
        >
          <span>{onboardingIndex === 2 ? 'Get Started' : 'Next Step'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
