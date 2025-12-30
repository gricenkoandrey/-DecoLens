import React, { useState, useEffect } from 'react';

interface StoryModalProps {
  storyId: string;
  onClose: () => void;
}

const StoryModal: React.FC<StoryModalProps> = ({ storyId, onClose }) => {
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState(0);

  // How It Works Data
  const tutorialSteps = [
    {
       title: "Фото пространства",
       text: "Сделай фото своей комнаты. Главное — захватить ракурс и то место, куда планируешь поставить новую мебель.",
       emoji: "📸"
    },
    {
       title: "Добавь предмет",
       text: "Загрузи фото дивана, стола или кресла прямо из интернет-магазина. Приложение само обработает изображение.",
       emoji: "🛋️"
    },
    {
       title: "Примерка",
       text: "AI аккуратно встроит этот предмет в твою комнату. Стены и пол останутся прежними — изменится только мебель.",
       emoji: "✨"
    }
  ];

  const handleNext = () => {
    if (step < tutorialSteps.length - 1) {
        setStep(step + 1);
        setProgress(0);
    } else {
        onClose();
    }
  };

  useEffect(() => {
    if (storyId === 'how-it-works') {
       const timer = setInterval(() => {
         setProgress(old => {
           if (old >= 100) {
              if (step < tutorialSteps.length - 1) {
                  setStep(s => s + 1);
                  return 0;
              } else {
                  clearInterval(timer);
                  onClose();
                  return 100;
              }
           }
           return old + 1; 
         });
       }, 50); // ~5 seconds per slide
       return () => clearInterval(timer);
    }
  }, [storyId, step, tutorialSteps.length, onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col font-sans overflow-hidden">
        
        {/* ANIMATED BACKGROUND */}
        <div className="absolute inset-0 z-0">
            {/* Dark Base */}
            <div className="absolute inset-0 bg-[#050505]"></div>
            
            {/* Moving Grid */}
            <div className="absolute inset-[-100%] top-[-50%] bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] animate-grid-move transform perspective-[500px] rotate-x-12 opacity-50"></div>
            
            {/* Vignette / Fade Overlay to focus center */}
            <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#000000]/80 to-[#000000]"></div>
            
            {/* Blue Glow Spot */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-600/10 blur-[80px] rounded-full animate-pulse-slow"></div>
        </div>

        {/* Header / Progress */}
        <div className="pt-safe px-2 pb-2 mt-2 flex gap-1 z-20">
            {storyId === 'how-it-works' ? (
                tutorialSteps.map((_, idx) => (
                    <div key={idx} className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                        <div 
                            className={`h-full bg-white transition-all duration-100 ease-linear shadow-[0_0_10px_rgba(255,255,255,0.5)] ${idx < step ? 'w-full' : idx === step ? '' : 'w-0'}`}
                            style={{ width: idx === step ? `${progress}%` : undefined }}
                        ></div>
                    </div>
                ))
            ) : (
                <div className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-full animate-[loading_5s_linear_forward]" style={{ animationDuration: '8s' }}></div>
                </div>
            )}
        </div>

        {/* Close Button */}
        <button 
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="absolute top-12 right-4 z-40 p-2 text-white/60 hover:text-white bg-black/20 backdrop-blur-md rounded-full border border-white/5 transition-colors"
        >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" />
            </svg>
        </button>

        {/* Clickable Area & Content */}
        <div 
            className="flex-1 relative z-10 flex flex-col items-center justify-center p-6 cursor-pointer"
            onClick={handleNext}
        >
            {storyId === 'how-it-works' && (
                <div className="flex flex-col items-center text-center space-y-8 max-w-sm animate-fade-in-up w-full">
                    {/* Visual Anchor */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
                        <div className="text-[8rem] leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] animate-float relative z-10 filter grayscale-[20%] contrast-125">
                            {tutorialSteps[step].emoji}
                        </div>
                    </div>

                    <div className="space-y-5 bg-black/20 backdrop-blur-sm p-6 rounded-3xl border border-white/5 shadow-2xl">
                        <h2 className="text-3xl font-bold tracking-tight text-white">{tutorialSteps[step].title}</h2>
                        <p className="text-lg text-gray-300 leading-relaxed font-medium">
                            {tutorialSteps[step].text}
                        </p>
                    </div>
                </div>
            )}
        </div>

        {/* Minimal Footer Hint */}
        <div className="absolute bottom-2 left-0 right-0 text-center pb-safe pointer-events-none z-20 opacity-50">
             <span className="text-[10px] text-white font-semibold tracking-[0.2em] uppercase shadow-black drop-shadow-md">
                Нажми для продолжения
            </span>
        </div>
    </div>
  );
};

export default StoryModal;