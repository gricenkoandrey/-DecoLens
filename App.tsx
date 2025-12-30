import React, { useState, useEffect } from 'react';
import { AppState, ShoppingItem, HistoryItem, Currency } from './types';
import CameraInput from './components/CameraInput';
import LoadingScreen from './components/LoadingScreen';
import BeforeAfterSlider from './components/BeforeAfterSlider';
import CustomItemUpload from './components/CustomItemUpload';
import ApiKeyModal from './components/ApiKeyModal';
import HistoryView from './components/HistoryView';
import StoriesBar from './components/StoriesBar';
import StoryModal from './components/StoryModal';
import { Logo } from './components/Logo';
import { generateRoomRedesign, generateShoppingList } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  // Initialize with 'splash' to show loading screen first
  const [appState, setAppState] = useState<AppState>('splash');
  
  // Logic: User key overrides Process Env.
  const [userApiKey, setUserApiKey] = useState<string>(() => localStorage.getItem('gemini_api_key') || '');
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [keyErrorMsg, setKeyErrorMsg] = useState<string>("");
  
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [customItemImages, setCustomItemImages] = useState<string[]>([]);
  
  // Settings
  const [currency, setCurrency] = useState<Currency>('RUB');
  
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const [activeStory, setActiveStory] = useState<string | null>(null);
  
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('design_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Splash Screen & Onboarding Logic
  useEffect(() => {
    if (appState === 'splash') {
      const timer = setTimeout(() => {
        const hasSeenIntro = localStorage.getItem('has_seen_intro');
        
        // Transition to landing
        setAppState('landing');
        
        // If first time, show onboarding
        if (!hasSeenIntro) {
           setActiveStory('how-it-works');
           localStorage.setItem('has_seen_intro', 'true');
        }
      }, 2500); // 2.5 seconds splash
      
      return () => clearTimeout(timer);
    }
  }, [appState]);

  useEffect(() => {
    localStorage.setItem('design_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [appState, activeTab]);

  const handleSaveApiKey = (key: string) => {
    setUserApiKey(key);
    localStorage.setItem('gemini_api_key', key);
    setIsKeyModalOpen(false);
    setKeyErrorMsg(""); // Clear error on new key
    // Automatically retry if we were processing
    if (appState === 'preview' && originalImage) {
        handleStartProcessing(key); 
    }
  };

  const handleCapture = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage(reader.result as string);
      setAppState('preview');
    };
    reader.readAsDataURL(file);
  };

  const loadDemo = async () => {
    setAppState('processing');
    try {
        const response = await fetch('https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=2158&auto=format&fit=crop');
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
            setOriginalImage(reader.result as string);
            setAppState('preview');
        };
        reader.readAsDataURL(blob);
    } catch (e) {
        setAppState('capture');
    }
  };

  const handleStartProcessing = async (forceKey?: string) => {
    if (!originalImage) return;

    // Determine which key to use: Force > User > Default
    const activeKey = forceKey || userApiKey || process.env.API_KEY;

    if (!activeKey) {
      setKeyErrorMsg("Для работы требуется API ключ");
      setIsKeyModalOpen(true);
      return;
    }

    setAppState('processing');
    setError(null);

    try {
      const [imgResult, listResult] = await Promise.all([
        generateRoomRedesign(activeKey, originalImage, customItemImages),
        generateShoppingList(activeKey, currency)
      ]);

      if (imgResult) {
        setGeneratedImage(imgResult);
        setShoppingList(listResult);
        
        const total = listResult.reduce((acc, item) => acc + item.price, 0);
        const totalCostStr = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: currency, maximumFractionDigits: 0 }).format(total);
        
        const newHistoryItem: HistoryItem = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          originalImage: originalImage,
          generatedImage: imgResult,
          totalCost: totalCostStr,
          style: 'Auto'
        };
        
        setHistory(prev => [newHistoryItem, ...prev]);
        setAppState('result');
      } else {
        throw new Error("Не удалось сгенерировать изображение. Попробуйте другое фото.");
      }

    } catch (err: any) {
      console.error(err);
      setAppState('preview'); // Go back to preview
      
      const message = err.message || "";
      
      // Fallback Logic: Detect Quota or Key issues
      if (message.includes("QUOTA_EXCEEDED") || message.includes("429")) {
          setKeyErrorMsg("Лимит бесплатных генераций исчерпан. Пожалуйста, введите свой ключ.");
          setIsKeyModalOpen(true);
      } else if (message.includes("KEY_INVALID") || message.includes("403")) {
          setKeyErrorMsg("Ошибка доступа. Введите корректный API ключ.");
          setIsKeyModalOpen(true);
      } else {
          setError("Произошла ошибка при обработке. Попробуйте другое фото.");
      }
    }
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setOriginalImage(item.originalImage);
    setGeneratedImage(item.generatedImage);
    setShoppingList([]); 
    setAppState('result');
    setActiveTab('create');
  };

  const resetApp = () => {
    setAppState('landing');
    setOriginalImage(null);
    setCustomItemImages([]);
    setGeneratedImage(null);
    setShoppingList([]);
  };

  const currencies: Currency[] = ['RUB', 'USD', 'KZT', 'EUR'];

  // Helper to determine if we should show the bottom nav
  const isLandingPage = appState === 'landing' && activeTab === 'create';

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-blue-500/30 font-sans relative overflow-x-hidden">
      
      {/* SPLASH SCREEN */}
      {appState === 'splash' && (
          <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-fade-in">
              <div className="relative animate-float">
                  <div className="absolute inset-0 bg-blue-500/30 blur-3xl rounded-full"></div>
                  <Logo size="lg" />
              </div>
              <div className="mt-8 text-center space-y-3">
                  <h1 className="text-4xl font-extrabold tracking-tight text-white animate-pulse">DecoLens</h1>
                  <p className="text-gray-500 text-xs uppercase tracking-[0.3em] font-medium">AR Interior Design</p>
              </div>
          </div>
      )}

      {/* VISIBLE Tech Grid Background - Slightly increased visibility */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-70">
          <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-600/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/5 blur-[100px] rounded-full"></div>
          {/* Increased opacity for grid lines */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,transparent_0%,#000_100%)]"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:96px_96px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,transparent_10%,#000_100%)]"></div>
      </div>

      <ApiKeyModal 
        isOpen={isKeyModalOpen} 
        onClose={() => setIsKeyModalOpen(false)} 
        onSave={handleSaveApiKey}
        currentKey={userApiKey}
        errorMsg={keyErrorMsg}
      />
      
      {activeStory && (
          <StoryModal storyId={activeStory} onClose={() => setActiveStory(null)} />
      )}

      {/* Main Container - Constrained Width for better Typography */}
      {appState !== 'splash' && (
      <main className={`w-full max-w-[400px] mx-auto relative z-10 flex flex-col pb-safe ${isLandingPage ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
        
        {/* HEADER */}
        {/* Gradient added to header for separation */}
        <header className="fixed top-0 left-0 right-0 z-40 pt-safe transition-all duration-300 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-[#050505]/80 to-transparent h-28"></div>
            <div className="w-full max-w-[400px] mx-auto px-6 py-5 flex items-center justify-between relative pointer-events-auto">
                {/* On landing, we don't need the logo reset button as we are already there */}
                {!isLandingPage ? (
                    <button onClick={resetApp} className="flex items-center gap-3 group pl-2">
                       <div className="transition-transform group-hover:scale-105 duration-300">
                          <Logo size="sm" />
                       </div>
                       <span className="font-bold tracking-tight text-xl text-white/90">DecoLens</span>
                    </button>
                ) : <div />} 
                
                <button 
                    onClick={() => { setIsKeyModalOpen(true); setKeyErrorMsg(""); }}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 transition-all active:scale-95"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-gray-300">
                        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                </button>
            </div>
        </header>

        {/* CONTENT AREA - Increased padding top and bottom */}
        <div className={`flex-1 flex flex-col justify-center px-6 ${isLandingPage ? 'pt-20 pb-4' : 'pt-24 pb-36'}`}>
            
            {/* LANDING */}
            {isLandingPage && (
              <div className="flex flex-col h-full animate-fade-in-up justify-center">
                  
                  {/* Main Content */}
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className="relative animate-float mb-6">
                        <Logo />
                      </div>

                      <div className="relative z-10 space-y-2 max-w-xs mx-auto mb-6">
                          <div className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em] border border-blue-500/20 bg-blue-500/10 px-3 py-1 rounded-full inline-block mb-3">
                             AR Интерьер
                          </div>
                          
                          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight gradient-text leading-none pb-1">
                            Новый<br/>Взгляд
                          </h1>
                          
                          <p className="text-gray-300 font-medium leading-9 text-lg px-2 max-w-[280px] mx-auto py-4">
                            Мгновенный редизайн твоей комнаты с помощью AI.
                          </p>
                      </div>

                      {/* Stories Section */}
                      <div className="mb-10 w-full">
                         <StoriesBar onOpen={setActiveStory} />
                      </div>
                  </div>
                
                  {/* Bottom Action */}
                  <div className="w-full space-y-6 pb-8">
                    <button 
                      onClick={() => setAppState('capture')}
                      className="w-full h-16 rounded-2xl bg-white text-black font-bold text-xl hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.15)] flex items-center justify-center gap-3 relative overflow-hidden"
                    >
                      <span className="relative z-10">Начать проект</span>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 relative z-10">
                         <path fillRule="evenodd" d="M12.97 3.97a.75.75 0 011.06 0l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 11-1.06-1.06l6.22-6.22H3a.75.75 0 010-1.5h16.19l-6.22-6.22a.75.75 0 010-1.06z" clipRule="evenodd" />
                      </svg>
                    </button>

                    <button 
                        onClick={() => setActiveTab('history')}
                        className="text-sm text-gray-300 font-medium hover:text-white transition-colors flex items-center justify-center gap-2 w-full py-3 rounded-xl hover:bg-white/5 active:scale-95"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20v-6M6 20V10M18 20V4"></path></svg>
                        <span>Мои проекты</span>
                    </button>
                  </div>
              </div>
            )}

            {/* HISTORY */}
            {activeTab === 'history' && (
                 <HistoryView 
                    history={history} 
                    onSelect={loadHistoryItem} 
                    onClear={() => setHistory([])}
                    onCreateClick={() => setActiveTab('create')} 
                 />
            )}

            {/* CREATE FLOW (Capture/Preview/Result) */}
            {activeTab === 'create' && appState !== 'landing' && (
              <div className="w-full h-full flex flex-col">
                 
                 {/* CAPTURE */}
                 {appState === 'capture' && (
                    <div className="flex-1 flex flex-col animate-fade-in-up">
                        <div className="mb-6">
                            <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Сканирование</h2>
                            <p className="text-gray-400 text-sm leading-relaxed">Сделайте фото комнаты. Старайтесь держать камеру ровно и захватить больше пространства.</p>
                        </div>

                        <div className="flex-1 mb-8">
                            <CameraInput onCapture={handleCapture} />
                        </div>
                        
                        <div className="text-center pb-6">
                            <button 
                                onClick={loadDemo}
                                className="text-xs text-gray-500 font-medium hover:text-white transition-colors uppercase tracking-widest"
                            >
                                Попробовать демо-режим
                            </button>
                        </div>
                    </div>
                 )}

                 {/* PREVIEW & EDIT */}
                 {appState === 'preview' && originalImage && (
                    <div className="flex-1 flex flex-col space-y-5 animate-fade-in-up">
                        <div className="relative rounded-[28px] overflow-hidden bg-[#121212] border border-white/10 shadow-2xl aspect-[3/4] group">
                            <img src={originalImage} className="w-full h-full object-cover opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>
                            
                            <button 
                                onClick={() => setAppState('capture')}
                                className="absolute top-4 right-4 bg-black/40 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1.5 rounded-full border border-white/10 active:bg-white/20 transition-all uppercase tracking-wide"
                            >
                                Изменить
                            </button>

                            <div className="absolute bottom-5 left-5">
                                <h3 className="text-base font-bold text-white drop-shadow-md">Исходное фото</h3>
                            </div>
                        </div>

                        {/* Settings Panel */}
                        <div className="glass-panel p-5 rounded-[28px] space-y-5">
                            
                            {/* Custom Items */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-bold text-base text-white">Мебель</h4>
                                        <p className="text-[11px] text-gray-500">Добавьте свои предметы (png/jpg)</p>
                                    </div>
                                </div>
                                <CustomItemUpload images={customItemImages} onChange={setCustomItemImages} />
                            </div>

                            <div className="h-px bg-white/5 w-full"></div>

                            {/* Currency Selector */}
                             <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wide">Валюта сметы</h4>
                                </div>
                                <div className="grid grid-cols-4 gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
                                    {currencies.map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => setCurrency(c)}
                                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                                                currency === c 
                                                ? 'bg-white text-black shadow-lg' 
                                                : 'text-gray-500 hover:text-white hover:bg-white/5'
                                            }`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3">
                                <span className="text-xs text-red-200">{error}</span>
                            </div>
                        )}

                        <button
                            onClick={() => handleStartProcessing()}
                            className="w-full py-4 rounded-[20px] bg-white text-black font-bold text-base shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-[0.98] transition-all hover:bg-gray-100 mb-20"
                        >
                            Сгенерировать интерьер
                        </button>
                    </div>
                 )}

                 {/* LOADING */}
                 {appState === 'processing' && <LoadingScreen />}

                 {/* RESULT */}
                 {appState === 'result' && originalImage && generatedImage && (
                    <div className="flex-1 flex flex-col space-y-6 animate-fade-in-up pb-8">
                        <div className="flex justify-between items-center">
                             <h2 className="text-2xl font-bold tracking-tight">Результат</h2>
                             <button 
                                onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = generatedImage;
                                    link.download = `DecoLens-${Date.now()}.png`;
                                    link.click();
                                }}
                                className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                            </button>
                        </div>

                        {/* Result View - Aspect Ratio 3:4 for portrait consistency */}
                        <div className="rounded-[32px] overflow-hidden border border-white/10 shadow-2xl ring-1 ring-white/5">
                            <BeforeAfterSlider beforeImage={originalImage} afterImage={generatedImage} />
                        </div>

                        {shoppingList.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest pl-1">Товары в интерьере</h3>
                                <div className="grid gap-2">
                                    {shoppingList.map((item, idx) => (
                                        <div key={idx} className="glass-panel p-3 rounded-xl active:bg-white/5 transition-colors group border-white/5">
                                            <div className="flex items-start justify-between">
                                                <div className="mr-4">
                                                    <div className="font-semibold text-sm text-white group-hover:text-blue-300 transition-colors">{item.name}</div>
                                                    <div className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">{item.description}</div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <div className="text-xs font-bold text-white">
                                                        {new Intl.NumberFormat('ru-RU', { style: 'currency', currency: currency, maximumFractionDigits: 0 }).format(item.price)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button 
                            onClick={() => setAppState('preview')}
                            className="w-full py-4 rounded-[20px] bg-[#1E1E1E] text-white font-medium border border-white/5 active:bg-[#2A2A2A] transition-all hover:border-white/20 text-sm"
                        >
                            Другой вариант
                        </button>
                    </div>
                 )}
              </div>
            )}
        </div>
      </main>
      )}

      {/* FIXED STATIC TAB BAR - HIDDEN ON LANDING PAGE OR SPLASH */}
      {!isLandingPage && appState !== 'splash' && (
          <>
            {/* Added Gradient overlay for bottom separation */}
            <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#050505] via-[#050505]/95 to-transparent z-40 pointer-events-none mb-safe"></div>

            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 mb-safe w-full max-w-[400px] px-6">
                <nav className="bg-[#121212]/90 backdrop-blur-xl rounded-2xl p-1 flex items-center shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)] border border-white/10 relative">
                    
                    <button 
                        onClick={() => {
                            setActiveTab('create');
                            if (appState === 'result') setAppState('preview');
                        }}
                        className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl transition-all duration-200 ${
                            activeTab === 'create' 
                            ? 'bg-white text-black shadow-md' 
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mb-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        <span className="text-[10px] font-bold tracking-wide">Создать</span>
                    </button>
                    
                    <div className="w-px h-6 bg-white/5 mx-1"></div>

                    <button 
                        onClick={() => setActiveTab('history')}
                        className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl transition-all duration-200 ${
                            activeTab === 'history' 
                            ? 'bg-white text-black shadow-md' 
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mb-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20v-6M6 20V10M18 20V4"></path></svg>
                        <span className="text-[10px] font-bold tracking-wide">История</span>
                    </button>

                </nav>
            </div>
          </>
      )}
    </div>
  );
};

export default App;