import React, { useRef } from 'react';

interface CameraInputProps {
  onCapture: (file: File) => void;
}

const CameraInput: React.FC<CameraInputProps> = ({ onCapture }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onCapture(e.target.files[0]);
    }
  };

  return (
    <div 
      className="relative w-full aspect-[3/4] bg-[#1c1c1e] rounded-[32px] overflow-hidden cursor-pointer group shadow-2xl border border-white/5"
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment" 
        className="hidden"
        onChange={handleFileChange}
      />
      
      {/* Viewfinder Overlay */}
      <div className="absolute inset-0 p-6 flex flex-col justify-between z-10 pointer-events-none">
          {/* Top Corners */}
          <div className="flex justify-between">
              <div className="w-8 h-8 border-l-4 border-t-4 border-white rounded-tl-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"></div>
              <div className="w-8 h-8 border-r-4 border-t-4 border-white rounded-tr-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"></div>
          </div>
          
          {/* Center Crosshair */}
          <div className="absolute inset-0 flex items-center justify-center opacity-40">
              <div className="w-12 h-12 relative">
                  <div className="absolute top-1/2 left-0 right-0 h-px bg-white shadow-sm"></div>
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white shadow-sm"></div>
              </div>
          </div>

          {/* Bottom Corners */}
          <div className="flex justify-between items-end">
              <div className="w-8 h-8 border-l-4 border-b-4 border-white rounded-bl-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"></div>
              <div className="w-8 h-8 border-r-4 border-b-4 border-white rounded-br-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"></div>
          </div>
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 transition-transform duration-500 group-hover:scale-105">
          <div className="w-20 h-20 rounded-full border-2 border-white flex items-center justify-center group-hover:bg-white/10 transition-colors shadow-lg animate-pulse">
              <div className="w-16 h-16 bg-white rounded-full"></div>
          </div>
      </div>
      
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px]"></div>
    </div>
  );
};

export default CameraInput;