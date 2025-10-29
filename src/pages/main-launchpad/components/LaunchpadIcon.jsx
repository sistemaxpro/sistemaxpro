import React, { useState } from 'react';

const LaunchpadIcon = ({ app, onClick, delay = 0, screenSize = 'desktop' }) => {
  const [isPressed, setIsPressed] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handleMouseDown = () => {
    setIsPressed(true);
  };

  const handleMouseUp = () => {
    setIsPressed(false);
  };

  const handleClick = () => {
    // Add haptic feedback animation
    setIsPressed(true);
    setTimeout(() => {
      setIsPressed(false);
      onClick(app);
    }, 100);
  };

  const handleMouseEnter = () => {
    setIsFocused(true);
  };

  const handleMouseLeave = () => {
    setIsFocused(false);
    setIsPressed(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  // Extract color values from Tailwind gradient for dynamic glow
  const getGlowColor = () => {
    const colorMap = {
      'from-blue-500': 'rgba(59, 130, 246, 0.6)',
      'from-green-500': 'rgba(34, 197, 94, 0.6)',
      'from-yellow-500': 'rgba(234, 179, 8, 0.6)',
      'from-purple-500': 'rgba(168, 85, 247, 0.6)',
      'from-red-500': 'rgba(239, 68, 68, 0.6)',
      'from-indigo-500': 'rgba(99, 102, 241, 0.6)',
      'from-gray-500': 'rgba(107, 114, 128, 0.6)',
      'from-teal-500': 'rgba(20, 184, 166, 0.6)',
      'from-orange-500': 'rgba(249, 115, 22, 0.6)',
      'from-pink-500': 'rgba(236, 72, 153, 0.6)',
      'from-slate-500': 'rgba(100, 116, 139, 0.6)',
      'from-cyan-500': 'rgba(6, 182, 212, 0.6)',
    };

    const colorClass = app?.color?.split(' ')?.[0];
    return colorMap?.[colorClass] || 'rgba(59, 130, 246, 0.6)';
  };

  // Responsive sizing based on screen size
  const getIconSizing = () => {
    switch (screenSize) {
      case 'mobile':
        return {
          container: 'w-16 h-16',
          emoji: 'text-2xl',
          nameSize: 'text-xs',
          rounding: 'rounded-2xl'
        };
      case 'tablet':
        return {
          container: 'w-20 h-20',
          emoji: 'text-3xl',
          nameSize: 'text-xs',
          rounding: 'rounded-3xl'
        };
      case 'desktop':
      default:
        return {
          container: 'w-20 h-20 md:w-24 md:h-24',
          emoji: 'text-3xl md:text-4xl',
          nameSize: 'text-xs md:text-sm',
          rounding: 'rounded-3xl'
        };
    }
  };

  const { container, emoji, nameSize, rounding } = getIconSizing();

  // Touch-friendly adjustments for mobile
  const getTouchStyles = () => {
    if (screenSize === 'mobile') {
      return {
        minTouchTarget: 'min-w-[44px] min-h-[44px]', // iOS HIG minimum
        tapHighlight: 'select-none touch-manipulation',
        activeScale: isPressed ? 'scale-90' : 'scale-100'
      };
    }
    return {
      minTouchTarget: '',
      tapHighlight: 'select-none',
      activeScale: isPressed ? 'scale-95' : 'scale-100'
    };
  };

  const { minTouchTarget, tapHighlight, activeScale } = getTouchStyles();

  return (
    <button
      type="button"
      className={`group cursor-pointer focus:outline-none bg-transparent border-none p-0 ${tapHighlight} ${minTouchTarget}`}
      style={{
        animationDelay: `${delay}ms`,
        animation: 'fadeInUp 0.6s ease-out forwards',
      }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e?.key === 'Enter' || e?.key === ' ') {
          e?.preventDefault();
          handleClick();
        }
      }}
    >
      {/* App Icon Container with Illumination Effect */}
      <div className={`
        relative ${container}
        transform transition-all duration-300 ease-out
        ${activeScale}
        ${isFocused ? 'scale-105' : ''}
      `}>
        {/* Glow Effect Layer - Reduced for mobile */}
        {isFocused && (
          <div 
            className={`absolute inset-0 ${rounding} blur-lg transition-opacity duration-300`}
            style={{
              background: getGlowColor(),
              boxShadow: screenSize === 'mobile' 
                ? `0 0 15px ${getGlowColor()}, 0 0 30px ${getGlowColor()}`
                : `0 0 30px ${getGlowColor()}, 0 0 60px ${getGlowColor()}`,
              transform: screenSize === 'mobile' ? 'scale(1.1)' : 'scale(1.2)',
              zIndex: -1
            }}
          />
        )}
        
        {/* Icon Background with Glassmorphism */}
        <div className={`
          w-full h-full ${rounding}
          backdrop-blur-xl bg-gradient-to-br ${app?.color}
          border border-white/20 shadow-2xl
          flex items-center justify-center
          transition-all duration-300
          ${isPressed ? 'brightness-90' : 'brightness-100'}
          ${isFocused ? 'brightness-110 border-white/40' : ''}
        `}>
          {/* Icon Emoji/Symbol */}
          <span className={`${emoji} select-none`}>
            {app?.icon}
          </span>
        </div>
      </div>
      
      {/* App Name - Responsive text and spacing */}
      <div className={`${screenSize === 'mobile' ? 'mt-1' : 'mt-2'} text-center`}>
        <p className={`
          ${nameSize} font-thin text-white/90 drop-shadow-lg
          transition-all duration-300
          ${screenSize === 'mobile' ? 'leading-tight' : ''}
          ${isFocused ? 'text-white brightness-125' : ''}
        `}>
          {/* Truncate long names on mobile */}
          {screenSize === 'mobile' && app?.name?.length > 12 
            ? `${app?.name?.substring(0, 12)}...` 
            : app?.name
          }
        </p>
        
        {/* Priority indicator for mobile organization */}
        {screenSize === 'mobile' && app?.priority === 1 && (
          <div className="w-1 h-1 bg-white/40 rounded-full mx-auto mt-1"></div>
        )}
      </div>
      
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.8);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </button>
  );
};

export default LaunchpadIcon;
