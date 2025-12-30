import React from 'react';
import { HistoryItem } from '../types';

interface HistoryViewProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onCreateClick: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ history, onSelect, onClear, onCreateClick }) => {
  if (history.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-8 animate-fade-in px-4">
            <div className="relative group">
                {/* Enhanced Glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-purple-500/20 blur-2xl rounded-full transition-all duration-700 group-hover:blur-3xl"></div>
                
                {/* Icon Container with Gradient and Detail */}
                <div className="relative w-32 h-32 rounded-[40px] bg-gradient-to-br from-[#2A2A2A] to-[#1A1A1A] flex items-center justify-center border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] ring-1 ring-white/5 group-hover:scale-105 transition-transform duration-500">
                    
                    {/* Inner Decorative Ring */}
                    <div className="absolute inset-3 rounded-[32px] border border-white/5 opacity-50"></div>
                    
                    {/* Icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-14 h-14 text-gray-200 drop-shadow-[0_0_15px_rgba(255,255,255,0.15)]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                    </svg>
                </div>
            </div>
            
            <div className="space-y-3 max-w-xs mx-auto">
                <h3 className="text-2xl font-bold text-white">Здесь пока пусто</h3>
                <p className="text-gray-400 text-base leading-relaxed">
                    Все ваши будущие преображения интерьера будут сохранены в этом разделе.
                </p>
            </div>

            <button 
                onClick={onCreateClick}
                className="px-8 py-4 rounded-2xl bg-white text-black font-bold text-lg hover:bg-gray-100 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)]"
            >
                Создать первый проект
            </button>
        </div>
      );
  }

  return (
    <div className="w-full animate-fade-in pb-20">
      <div className="flex items-center justify-between mb-8 sticky top-0 z-10 pt-2 pb-4 bg-[#050505]/80 backdrop-blur-xl">
        <h2 className="text-3xl font-bold tracking-tight text-white">История</h2>
        <button 
            onClick={onClear} 
            className="text-xs font-semibold text-red-500 uppercase tracking-wide hover:opacity-70 transition-opacity"
        >
          Очистить
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {history.map((item, index) => (
          <div 
            key={item.id} 
            onClick={() => onSelect(item)}
            className="group relative bg-[#1c1c1e] rounded-[24px] overflow-hidden cursor-pointer border border-white/5 active:scale-[0.98] transition-all"
            style={{ animation: `fadeInUp 0.5s ease-out ${index * 0.1}s forwards`, opacity: 0 }}
          >
            <div className="aspect-[4/3] relative">
                <img 
                    src={item.generatedImage} 
                    alt="Result" 
                    className="w-full h-full object-cover" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c1c1e] via-transparent to-transparent opacity-50"></div>
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10">
                     <span className="text-[10px] font-mono text-gray-300">{new Date(item.timestamp).toLocaleDateString()}</span>
                </div>
            </div>
            
            <div className="p-5">
                <div className="flex justify-between items-center">
                    <div>
                        <h4 className="text-white font-semibold text-lg">Авто-дизайн</h4>
                        <p className="text-xs text-gray-500 mt-0.5">Gemini AI</p>
                    </div>
                    <div className="text-right">
                        <div className="text-white font-bold">{item.totalCost}</div>
                        <div className="text-[10px] text-gray-500 uppercase">Бюджет</div>
                    </div>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryView;