import React, { useRef } from 'react';

interface CustomItemUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
}

const CustomItemUpload: React.FC<CustomItemUploadProps> = ({ images, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange([...images, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (indexToRemove: number) => {
    onChange(images.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="space-y-3">
        <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
        />
        
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {/* Add Button - Solid Style */}
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-shrink-0 w-20 h-20 rounded-2xl bg-[#252525] border border-white/5 hover:bg-[#333] flex items-center justify-center text-gray-400 hover:text-white transition-all active:scale-95 shadow-sm"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
            </button>

            {/* Images */}
            {images.map((img, idx) => (
                <div key={idx} className="flex-shrink-0 relative w-20 h-20 rounded-2xl overflow-hidden border border-white/10 group">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button 
                        onClick={() => removeImage(idx)}
                        className="absolute top-0 right-0 w-8 h-8 flex items-center justify-center bg-black/60 backdrop-blur-md rounded-bl-xl text-white hover:bg-red-500/90 transition-colors z-10"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                        </svg>
                    </button>
                </div>
            ))}
        </div>
    </div>
  );
};

export default CustomItemUpload;