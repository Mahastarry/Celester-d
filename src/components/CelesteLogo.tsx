import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const CelesteLogoIcon: React.FC<LogoProps> = ({ className = 'w-8 h-8', size }) => {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Definition for the golden star */}
        <g id="celeste-logo-star">
          <path
            d="M 0,-5 L 1.47,-1.91 L 5,-1.47 L 2.38,0.95 L 3.24,4.53 L 0,2.5 L -3.24,4.53 L -2.38,0.95 L -5,-1.47 L -1.47,-1.91 Z"
            fill="#FCD34D"
          />
        </g>
      </defs>

      {/* Curved Pastel Lavender Cone/Arch */}
      <path
        d="M 18 73 Q 33 34 50 14 Q 67 34 82 73 Q 50 58 18 73 Z"
        fill="#D4C4E7"
      />

      {/* Stars under the concave base */}
      {/* Left Star: tilted and smaller */}
      <use href="#celeste-logo-star" transform="translate(26, 85) rotate(-15) scale(1.3)" />

      {/* Central Star: larger and straight */}
      <use href="#celeste-logo-star" transform="translate(50, 78) scale(1.8)" />

      {/* Right Star: tilted and smaller */}
      <use href="#celeste-logo-star" transform="translate(74, 85) rotate(15) scale(1.3)" />
    </svg>
  );
};

export const CelesteLogoFull: React.FC<LogoProps & { textColorClassName?: string }> = ({
  className = 'h-8',
  size,
  textColorClassName = 'text-slate-900',
}) => {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <CelesteLogoIcon size={size} className="w-8 h-8 flex-shrink-0" />
      <span className={`font-serif text-lg tracking-widest font-extrabold uppercase ${textColorClassName}`}>
        Celesté
      </span>
    </div>
  );
};
