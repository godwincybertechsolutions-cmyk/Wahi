import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Coins } from 'lucide-react';

export default function SplashScreen() {
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            navigate('/onboarding');
          }, 300);
          return 100;
        }
        return prev + 4;
      });
    }, 80);

    return () => clearInterval(interval);
  }, [navigate]);


  return (
    <div className="relative flex flex-col items-center justify-between w-full h-full text-white bg-gradient-to-b from-[#005240] to-[#00382c] overflow-hidden p-8 font-sans">
      {/* Background Decorative Ripples */}
      <div className="absolute inset-x-0 top-0 flex justify-center opacity-10 pointer-events-none">
        <div className="w-[500px] h-[500px] rounded-full border border-white/40 -translate-y-1/2 animate-pulse" />
      </div>

      <div /> {/* Spacer */}

      {/* Brand logo & tagline inside centered area */}
      <div className="flex flex-col items-center justify-center text-center space-y-6 select-none z-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex items-center justify-center p-5 bg-white/10 rounded-3xl backdrop-blur-md shadow-2xl border border-white/20"
        >
          <Coins className="w-16 h-16 text-[#00E676] stroke-[1.5]" />
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="space-y-2"
        >
          <h1 className="text-5xl font-extrabold tracking-tight text-white font-sans">
            Wahi<span className="text-[#00E676]">.</span>
          </h1>
          <div className="h-1 w-12 bg-[#00E676] mx-auto rounded-full" />
        </motion.div>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-base text-gray-200 tracking-wide font-medium"
        >
          Pesa yako. Wahi yako.
        </motion.p>
      </div>

      {/* Subtext and Loader Progress */}
      <div className="w-full max-w-xs space-y-4 mb-8 z-10">
        <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#00E676] to-emerald-400"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-xs text-emerald-200/80 font-mono tracking-wider">
          <span>SECURE BANKING</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
}
