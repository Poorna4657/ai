import React, { useState, useRef, useEffect } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../../context/LanguageContext';
import { Globe, ChevronDown, Check } from 'lucide-react';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-[#F7FAFC] hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-black text-[#172B4D] transition shadow-sm"
        aria-label="Select Regional Language"
      >
        <Globe className="w-3.5 h-3.5 text-[#1565C0]" />
        <span className="font-black text-[#172B4D]">{currentLangObj.nativeName}</span>
        <span className="text-[10px] text-[#64748B] uppercase font-mono font-bold">({currentLangObj.code})</span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#64748B] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 py-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-72 overflow-y-auto">
          <div className="px-3 py-1.5 text-[10px] font-black text-[#1565C0] uppercase tracking-wider border-b border-slate-100 mb-1">
            Select Indian Language (11 Supported)
          </div>

          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code as LanguageCode);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition ${
                  isSelected
                    ? 'bg-blue-50 text-[#1565C0] font-black'
                    : 'text-[#172B4D] hover:bg-slate-50 font-bold'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm">{lang.nativeName}</span>
                  <span className="text-[10px] text-[#64748B]">({lang.name})</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#1565C0]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
