
import React, { useEffect, useState } from 'react';

interface IntroAnimationProps {
  onComplete: () => void;
}

const IntroAnimation: React.FC<IntroAnimationProps> = ({ onComplete }) => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // Stage 1: Initial black screen (0ms)
    // Stage 2: Logo appears (500ms)
    setTimeout(() => setStage(1), 500);
    
    // Stage 3: Text slides up (1200ms)
    setTimeout(() => setStage(2), 1200);

    // Stage 4: Loading bar fills (1800ms)
    setTimeout(() => setStage(3), 1800);

    // Stage 5: Fade out (3500ms)
    setTimeout(() => setStage(4), 3500);

    // Complete (4000ms)
    setTimeout(onComplete, 4000);
  }, [onComplete]);

  if (stage === 4) return null; // Or return a fade-out container

  return (
    <div className={`fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center transition-opacity duration-700 ${stage === 4 ? 'opacity-0' : 'opacity-100'}`}>
      
      <div className="relative flex items-center justify-center">
        {/* Logo Container */}
        <div className={`relative w-24 h-24 mb-6 transition-all duration-1000 transform ${stage >= 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            <div className="absolute inset-0 bg-indigo-600/20 rounded-full blur-xl"></div>
            <i className="fa-regular fa-file-lines text-white text-6xl absolute top-0 left-0"></i>
            <i className="fa-solid fa-user text-white text-2xl absolute top-6 left-5"></i>
            <i className="fa-solid fa-gear text-indigo-500 text-3xl absolute -bottom-2 -right-2 bg-slate-950 rounded-full border-4 border-slate-950 animate-spin-slow"></i>
        </div>
      </div>

      {/* Brand Name */}
      <div className="overflow-hidden mb-8 text-center">
        <h1 className={`text-4xl md:text-5xl font-bold text-white tracking-tight transition-all duration-1000 transform ${stage >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          Resume<span className="text-indigo-500">IntelliX</span>
        </h1>
        <p className={`mt-2 text-slate-400 text-sm font-medium tracking-widest uppercase transition-all duration-1000 delay-200 transform ${stage >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          Enterprise HR Intelligence
        </p>
      </div>

      {/* Loading Line */}
      <div className={`w-64 h-1 bg-slate-800 rounded-full overflow-hidden transition-opacity duration-500 ${stage >= 3 ? 'opacity-100' : 'opacity-0'}`}>
        <div className="h-full bg-indigo-500 animate-slide-in-progress w-full origin-left"></div>
      </div>

    </div>
  );
};

export default IntroAnimation;