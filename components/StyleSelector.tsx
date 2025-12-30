import React from 'react';
import { STYLES } from '../constants';
import { DesignStyle } from '../types';

interface StyleSelectorProps {
  selectedStyle: DesignStyle | null;
  onSelect: (style: DesignStyle) => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ selectedStyle, onSelect }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {STYLES.map((style) => (
        <button
          key={style.id}
          onClick={() => onSelect(style.id)}
          className={`relative overflow-hidden rounded-xl aspect-[4/3] group transition-all duration-300 border-2 text-left ${
            selectedStyle === style.id ? 'border-brand-500 scale-105 shadow-xl shadow-brand-500/20' : 'border-transparent hover:border-gray-700'
          }`}
        >
          <img 
            src={style.image} 
            alt={style.label} 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-60 group-hover:opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 flex flex-col justify-end">
            <h3 className={`font-bold text-lg ${selectedStyle === style.id ? 'text-brand-300' : 'text-white'}`}>
              {style.label}
            </h3>
            <p className="text-xs text-gray-300 line-clamp-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {style.description}
            </p>
          </div>
          
          {selectedStyle === style.id && (
            <div className="absolute top-2 right-2 bg-brand-500 text-white rounded-full p-1">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

export default StyleSelector;
