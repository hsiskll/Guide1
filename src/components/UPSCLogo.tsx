import React from 'react';
import AwareWolfLogo from './AwareWolfLogo';

interface UPSCLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
}

export default function UPSCLogo({ className = '', size = 'md', showLabel = false }: UPSCLogoProps) {
  return <AwareWolfLogo className={className} size={size} showLabel={showLabel} />;
}
