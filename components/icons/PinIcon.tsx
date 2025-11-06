import React from 'react';

export const PinIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 17v5" />
    <path d="M9 17h6" />
    <path d="M16 9c0-2.3-2-4-4-4S8 6.7 8 9c0 .8.2 1.5.6 2.1l3.4 4.9 3.4-4.9c.4-.6.6-1.3.6-2.1z" />
  </svg>
);
