import React from 'react';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  textColor?: string;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  showText = true,
  textColor,
  className = ''
}) => {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 52 : 40;
  const titleSize = size === 'sm' ? '1.15rem' : size === 'lg' ? '1.9rem' : '1.45rem';
  const subtitleSize = size === 'sm' ? '0.62rem' : size === 'lg' ? '0.78rem' : '0.68rem';

  return (
    <div className={`app-brand-logo ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: size === 'sm' ? '10px' : '14px', userSelect: 'none' }}>
      {/* ── Neo-Brutalist Vector Icon ── */}
      <div 
        style={{
          width: `${iconSize}px`,
          height: `${iconSize}px`,
          borderRadius: '8px',
          background: '#B8F065',
          border: '2.5px solid #121212',
          boxShadow: '3px 3px 0px #121212',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          flexShrink: 0,
          transform: 'rotate(-2deg)',
          transition: 'transform 0.15s ease'
        }}
      >
        <svg 
          width={iconSize * 0.65} 
          height={iconSize * 0.65} 
          viewBox="0 0 24 24" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Isometric Diamond / Neural Core */}
          <path 
            d="M12 2L21 7.5V16.5L12 22L3 16.5V7.5L12 2Z" 
            fill="#090D16" 
            stroke="#121212" 
            strokeWidth="1.5" 
          />
          {/* Neon Facet Accent */}
          <path 
            d="M12 2L21 7.5L12 13L3 7.5L12 2Z" 
            fill="#E85A37" 
            stroke="#121212" 
            strokeWidth="1.2" 
          />
          {/* AI Neural Spark Core */}
          <path 
            d="M12 7.5L13.5 11L17 12L13.5 13L12 16.5L10.5 13L7 12L10.5 11L12 7.5Z" 
            fill="#B8F065" 
          />
          <circle cx="12" cy="12" r="1.5" fill="#FFFFFF" />
        </svg>

        {/* Small Retro Pin Badge Accent */}
        <span 
          style={{
            position: 'absolute',
            top: '-5px',
            right: '-5px',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#E85A37',
            border: '1.5px solid #121212',
            boxShadow: '1px 1px 0px #121212'
          }} 
        />
      </div>

      {/* ── Brand Typography ── */}
      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span 
              className="font-bebas" 
              style={{ 
                fontSize: titleSize, 
                letterSpacing: '0.05em', 
                color: textColor || 'inherit', 
                fontWeight: 900 
              }}
            >
              COPILOT
            </span>
            <span 
              className="retro-sticker-orange" 
              style={{ 
                fontSize: size === 'sm' ? '0.58rem' : '0.65rem', 
                padding: '1px 5px',
                transform: 'rotate(2deg)'
              }}
            >
              AI STUDIO
            </span>
          </div>
          <span 
            style={{ 
              fontSize: subtitleSize, 
              color: textColor ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary, #64748b)', 
              fontFamily: 'Space Mono, monospace', 
              fontWeight: 700, 
              letterSpacing: '0.04em',
              marginTop: '2px'
            }}
          >
            PRODUCT INTELLIGENCE OS
          </span>
        </div>
      )}
    </div>
  );
};
