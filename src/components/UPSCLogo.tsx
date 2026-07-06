import React from 'react';

interface UPSCLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function UPSCLogo({ className = '', size = 'md' }: UPSCLogoProps) {
  // Map size to dimension classes
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const currentSize = sizeClasses[size];

  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${currentSize} ${className} select-none shrink-0`}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background elegant circular shield */}
      <circle cx="50" cy="50" r="48" fill="var(--ra)" stroke="var(--gd)" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="44" stroke="var(--gd)" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.6" />
      
      {/* Laurel Wreaths (symmetrical laurels matching the administrative seal of the Civil Services) */}
      <g stroke="var(--gd)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Left wreath leaf paths */}
        <path d="M24 55 C23 47 26 39 32 34" />
        <path d="M24 53 Q21 51 23 49" fill="var(--gd)" />
        <path d="M25 46 Q22 44 25 42" fill="var(--gd)" />
        <path d="M27 40 Q24 38 27 36" fill="var(--gd)" />
        <path d="M31 35 Q28 33 31 31" fill="var(--gd)" />
        
        {/* Right wreath leaf paths */}
        <path d="M76 55 C77 47 74 39 68 34" />
        <path d="M76 53 Q79 51 77 49" fill="var(--gd)" />
        <path d="M75 46 Q78 44 75 42" fill="var(--gd)" />
        <path d="M73 40 Q76 38 73 36" fill="var(--gd)" />
        <path d="M69 35 Q72 33 69 31" fill="var(--gd)" />
      </g>
      
      {/* Central Lion Capital representation */}
      <g fill="var(--gd)" opacity="0.95">
        {/* Column base / abacus pedestal */}
        <path d="M38 68 H62 V71 H38 V68 Z" />
        <path d="M41 71 L43 74 H57 L59 71 H41 Z" />
        <rect x="46" y="74" width="8" height="3" />
        
        {/* Three lions representation */}
        {/* Center Lion */}
        <path d="M47 41 C47 38 49 35 50 33 C51 35 53 38 53 41 C53 45 51 49 51 54 H49 C49 49 47 45 47 41 Z" />
        {/* Left Lion */}
        <path d="M41 44 C40 41 42 39 44 37 C45 39 46 42 45 45 C44 48 43 51 44 55 H42 C41 51 41 48 41 44 Z" />
        {/* Right Lion */}
        <path d="M59 44 C60 41 58 39 56 37 C55 39 54 42 55 45 C56 48 57 51 56 55 H58 C59 51 59 48 59 44 Z" />
        
        {/* Lion Eyes and Details */}
        <circle cx="50" cy="36" r="1.2" fill="var(--ra)" />
        <circle cx="43.5" cy="39" r="0.9" fill="var(--ra)" />
        <circle cx="56.5" cy="39" r="0.9" fill="var(--ra)" />
        
        {/* Majestic crown curls on chest */}
        <path d="M48 46 Q50 44 52 46" stroke="var(--ra)" strokeWidth="0.6" />
        <path d="M44 49 Q46 47 48 49" stroke="var(--ra)" strokeWidth="0.6" />
        <path d="M52 49 Q54 47 56 49" stroke="var(--ra)" strokeWidth="0.6" />
      </g>
      
      {/* Ashoka Chakra in the center of the abacus */}
      <g stroke="var(--gd)" strokeWidth="0.75" fill="none">
        <circle cx="50" cy="62" r="5" />
        <circle cx="50" cy="62" r="1.2" fill="var(--gd)" />
        {/* Symmetrical spokes of the wheel */}
        <line x1="50" y1="57" x2="50" y2="67" />
        <line x1="45" y1="62" x2="55" y2="62" />
        <line x1="46.5" y1="58.5" x2="53.5" y2="65.5" />
        <line x1="46.5" y1="65.5" x2="53.5" y2="58.5" />
        <line x1="48.2" y1="57.3" x2="51.8" y2="66.7" />
        <line x1="48.2" y1="66.7" x2="51.8" y2="57.3" />
        <line x1="45.3" y1="60.2" x2="54.7" y2="63.8" />
        <line x1="45.3" y1="63.8" x2="54.7" y2="60.2" />
      </g>
      
      {/* Decorative stars along circular border representing Academic Rigour */}
      <g fill="var(--gd)" opacity="0.8">
        <circle cx="50" cy="7" r="1" />
        <circle cx="16" cy="24" r="1" />
        <circle cx="84" cy="24" r="1" />
        <circle cx="7" cy="50" r="1" />
        <circle cx="93" cy="50" r="1" />
        <circle cx="16" cy="76" r="1" />
        <circle cx="84" cy="76" r="1" />
        <circle cx="50" cy="93" r="1" />
      </g>

      {/* Saffron and Green ribbons representing the national colors */}
      <path d="M34 84 C40 81 45 81 50 84 C55 81 60 81 66 84" stroke="#FF9933" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M34 87.5 C40 84.5 45 84.5 50 87.5 C55 84.5 60 84.5 66 87.5" stroke="#128807" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
