import React, { useState, useEffect } from 'react';
import { Home, ArrowLeft, Building2, User } from 'lucide-react';

interface FooterProps {
  onHome: () => void;
  onBack: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onHome, onBack }) => {
  return (
    <div className="fixed bottom-0 w-full bg-slate-900 text-white p-4 flex justify-between items-center z-50 shadow-lg">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 hover:text-blue-400 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>
      <div className="text-sm font-light opacity-50">TurnKey &copy; 2024</div>
      <button 
        onClick={onHome}
        className="flex items-center gap-2 hover:text-blue-400 transition-colors"
      >
        <span>Home</span>
        <Home size={20} />
      </button>
    </div>
  );
};

export const SplashScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          onFinish();
          return 100;
        }
        return prev + 2; // 50 ticks * 100ms = 5000ms = 5s
      });
    }, 100);

    return () => clearInterval(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 bg-slate-900 flex flex-col items-center justify-center text-white z-50">
      <div className="mb-8 animate-bounce">
        <Building2 size={80} className="text-blue-500" />
      </div>
      <h1 className="text-4xl font-bold mb-2 tracking-widest">TurnKey</h1>
      <p className="text-slate-400 mb-8">Industrial Solutions Managed.</p>
      
      <div className="w-64 h-2 bg-slate-700 rounded-full overflow-hidden">
        <div 
          className="h-full bg-blue-500 transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
