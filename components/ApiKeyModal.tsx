import React, { useState, useEffect } from 'react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (key: string) => void;
  currentKey: string;
  errorMsg?: string;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave, currentKey, errorMsg }) => {
  const [key, setKey] = useState(currentKey);

  useEffect(() => {
    setKey(currentKey);
  }, [currentKey]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      ></div>

      <div className="relative w-full sm:max-w-md bg-[#181818] rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl animate-fade-in-up border-t border-white/10 sm:border ring-1 ring-white/5">
        
        {/* Close Button (X) */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div className="p-8 space-y-6">
            <div className="w-12 h-1 bg-gray-700 rounded-full mx-auto sm:hidden mb-2"></div>
            
            <div className="text-center space-y-2">
                <div className="w-14 h-14 mx-auto bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20 mb-4 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7 text-blue-500"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                </div>
                <h3 className="text-2xl font-bold text-white tracking-tight">API Доступ</h3>
                <p className="text-gray-400 text-sm leading-relaxed max-w-xs mx-auto">
                    {errorMsg ? (
                        <span className="text-red-400 font-medium">{errorMsg}</span>
                    ) : (
                        "Введите ваш ключ Google AI для продолжения работы."
                    )}
                </p>
            </div>
            
            <div className="space-y-4">
                <input 
                    type="password" 
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-[#0A0A0A] text-white rounded-xl px-4 py-4 focus:ring-1 focus:ring-blue-500 focus:outline-none transition-all placeholder:text-gray-700 font-mono text-sm border border-white/10"
                />

                <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group"
                >
                    <span className="text-sm font-medium text-gray-300 group-hover:text-white">Получить бесплатный ключ</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </a>
            </div>

            <button 
                onClick={() => onSave(key)}
                disabled={!key}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all active:scale-[0.98] ${
                    key 
                    ? 'bg-white text-black hover:bg-gray-200 shadow-lg' 
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                }`}
            >
                Сохранить и продолжить
            </button>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;