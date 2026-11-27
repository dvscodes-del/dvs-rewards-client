import React from 'react';

export const BbqLogo: React.FC<{ className?: string }> = ({ className = "w-12 h-12" }) => (
  <div className={`relative rounded-full p-0.5 bg-gradient-to-tr from-amber-600 to-amber-400 shadow-md flex items-center justify-center shrink-0 ${className}`}>
    <div className="w-full h-full rounded-full bg-[#14100c] border border-amber-500/60 flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 48 48" fill="none" className="w-3/4 h-3/4" xmlns="http://www.w3.org/2000/svg">
        {/* Flames */}
        <path d="M24 8C24 8 20 13 20 17C20 19.2 21.8 21 24 21C26.2 21 28 19.2 28 17C28 13 24 8 24 8Z" fill="#F59E0B" />
        <path d="M24 12C24 12 22 14.5 22 16.5C22 17.6 22.9 18.5 24 18.5C25.1 18.5 26 17.6 26 16.5C26 14.5 24 12 24 12Z" fill="#EF4444" />
        <path d="M19 14C19 14 16 17 16 19.5C16 21.2 17.3 22.5 19 22.5C20.7 22.5 22 21.2 22 19.5C22 17 19 14 19 14Z" fill="#F59E0B" opacity="0.9" />
        <path d="M29 14C29 14 32 17 32 19.5C32 21.2 30.7 22.5 29 22.5C27.3 22.5 26 21.2 26 19.5C26 17 29 14 29 14Z" fill="#F59E0B" opacity="0.9" />

        {/* Grill Grate */}
        <rect x="11" y="24" width="26" height="3" rx="1.5" fill="#E5E7EB" />
        <line x1="16" y1="24" x2="16" y2="27" stroke="#1F2937" strokeWidth="1.5" />
        <line x1="20" y1="24" x2="20" y2="27" stroke="#1F2937" strokeWidth="1.5" />
        <line x1="24" y1="24" x2="24" y2="27" stroke="#1F2937" strokeWidth="1.5" />
        <line x1="28" y1="24" x2="28" y2="27" stroke="#1F2937" strokeWidth="1.5" />
        <line x1="32" y1="24" x2="32" y2="27" stroke="#1F2937" strokeWidth="1.5" />

        {/* Grill Bowl */}
        <path d="M13 27C13 33 17.9 38 24 38C30.1 38 35 33 35 27H13Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />

        {/* Crossed Spatula / Fork behind */}
        <line x1="10" y1="12" x2="38" y2="36" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" />
        <line x1="38" y1="12" x2="10" y2="36" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" />
        {/* Handles */}
        <rect x="7" y="10" width="5" height="4" rx="1" fill="#78350F" transform="rotate(40 7 10)" />
        <rect x="36" y="8" width="5" height="4" rx="1" fill="#78350F" transform="rotate(-40 36 8)" />
      </svg>
    </div>
  </div>
);
