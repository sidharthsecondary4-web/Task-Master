import React from 'react';

const Celebration: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none">
    {Array.from({ length: 12 }).map((_, i) => {
      const style = {
        '--i': i,
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '6px',
        height: '6px',
        background: `hsl(${Math.random() * 360}, 100%, 60%)`,
        borderRadius: '50%',
        animation: `celebrate 700ms ease-out forwards`,
        animationDelay: `${Math.random() * 50}ms`,
        transform: `translate(-50%, -50%) rotate(${i * 30}deg) translateX(20px) scale(0)`,
      } as React.CSSProperties;
      return <div key={i} style={style} />;
    })}
  </div>
);

export default Celebration;
