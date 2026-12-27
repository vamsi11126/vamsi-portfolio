import type { MouseEvent, ReactNode } from 'react';

interface SpotlightCardProps {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

export function SpotlightCard({ className = '', children, onClick }: SpotlightCardProps) {
  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty('--mx', `${x}px`);
    event.currentTarget.style.setProperty('--my', `${y}px`);
  };

  return (
    <article
      className={`spotlight-card ${className}`}
      onMouseMove={handleMouseMove}
      onClick={onClick}
    >
      {children}
    </article>
  );
}
