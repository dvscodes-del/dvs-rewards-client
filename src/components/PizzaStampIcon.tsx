import React from 'react';

export const PizzaStampIcon: React.FC<{ filled?: boolean; className?: string }> = ({ filled = true, className = "w-5 h-5" }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    stroke="none"
    className={`${className} ${filled ? "text-zinc-950" : "text-zinc-500/70"}`}
  >
    {/* Pizza slice silhouette matching Print 2 */}
    <path d="M12 2C8.5 2 4.5 3 2.5 4C2.1 4.2 2 4.7 2.2 5.1L11.2 21.4C11.5 22 12.5 22 12.8 21.4L21.8 5.1C22 4.7 21.9 4.2 21.5 4C19.5 3 15.5 2 12 2ZM7.5 7.5C8.3 7.5 9 8.2 9 9C9 9.8 8.3 10.5 7.5 10.5C6.7 10.5 6 9.8 6 9C6 8.2 6.7 7.5 7.5 7.5ZM13 13.5C13 12.7 13.7 12 14.5 12C15.3 12 16 12.7 16 13.5C16 14.3 15.3 15 14.5 15C13.7 15 13 14.3 13 13.5ZM15.5 8C15.5 7.2 16.2 6.5 17 6.5C17.8 6.5 18.5 7.2 18.5 8C18.5 8.8 17.8 9.5 17 9.5C16.2 9.5 15.5 8.8 15.5 8Z" />
  </svg>
);
