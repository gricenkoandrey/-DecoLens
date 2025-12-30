import React from 'react';

export const Logo: React.FC<{ size?: 'sm' | 'lg' }> = ({ size = 'lg' }) => {
  const dim = size === 'lg' ? 'w-16 h-16' : 'w-8 h-8';
  
  return (
    <div className={`relative ${dim} flex items-center justify-center`}>
      {/* Enhanced Glow */}
      <div className="absolute inset-0 bg-blue-500/40 blur-2xl rounded-full"></div>
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full relative z-10 text-white drop-shadow-lg">
        {/* Added subtle fill to make it look solid, not hollow */}
        <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="fill-white/5"/>
        <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="fill-white/5"/>
        <path d="M2 7V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M22 7V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 12V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="12" cy="12" r="3" className="fill-blue-500/20 stroke-blue-400" strokeWidth="1.5" />
      </svg>
    </div>
  );
};