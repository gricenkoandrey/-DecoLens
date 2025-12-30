import React, { useEffect, useState } from 'react';

const steps = [
  "Сканирование геометрии...",
  "Анализ освещения...",
  "Подбор мебели...",
  "Расчет стоимости...",
  "Рендеринг сцены..."
];

const LoadingScreen: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 2000); // Change text every 2 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-[50vh] text-center space-y-12 animate-fade-in py-10 relative">
      
      {/* Central Visual */}
      <div className="relative w-64 h-64">
        {/* Outer Ring */}
        <div className="absolute inset-0 border border-white/10 rounded-full animate-[spin_10s_linear_infinite]"></div>
        <div className="absolute inset-0 border-t border-blue-500/50 rounded-full animate-[spin_3s_linear_infinite]"></div>
        
        {/* Inner Grid */}
        <div className="absolute inset-4 rounded-full border border-white/5 bg-black/40 backdrop-blur-sm overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.1)_1px,transparent_1px)] bg-[size:20px_20px] animate-pulse-slow"></div>
            
            {/* Scanning Line */}
            <div className="absolute w-full h-[2px] bg-blue-500/80 shadow-[0_0_15px_rgba(59,130,246,1)] animate-[scan_2s_ease-in-out_infinite] top-0"></div>
            
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-white/80 animate-float" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
        </div>
      </div>
      
      {/* Text Info */}
      <div className="space-y-4 max-w-sm px-6 z-10">
        <h3 className="text-2xl font-bold text-white tracking-tight h-8">
            {steps[currentStep]}
        </h3>
        
        {/* Progress Bar */}
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-4">
            <div 
                className="h-full bg-blue-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            ></div>
        </div>
        
        <p className="text-gray-500 text-xs uppercase tracking-widest pt-2 font-mono">
            AI Processing Unit Active
        </p>
      </div>

      <style>{`
        @keyframes scan {
          0%, 100% { transform: translateY(-100px); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(100px); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;