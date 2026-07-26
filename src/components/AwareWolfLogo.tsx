import React from 'react';

interface AwareWolfLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
}

export default function AwareWolfLogo({ className = '', size = 'md', showLabel = false }: AwareWolfLogoProps) {
  const sizeClasses = {
    sm: 'w-7 h-7',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const currentSize = sizeClasses[size];

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <img
        src="/awarewolf.svg"
        alt="AwareWolf Logo"
        className={`${currentSize} shrink-0 object-contain rounded-lg transition-transform duration-200 hover:scale-105 shadow-2xs`}
      />

      {showLabel && (
        <div className="flex flex-col text-left">
          <span className="font-serif font-bold text-sm tracking-wide text-[var(--t1)] leading-none">
            Aware<span className="text-[var(--gd)]">Wolf</span>
          </span>
          <span className="text-[9px] uppercase tracking-widest font-mono text-[var(--gd)] font-bold mt-0.5">
            All-Aware Mentor
          </span>
        </div>
      )}
    </div>
  );
}
