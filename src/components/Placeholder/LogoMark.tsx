/**
 * LogoMark Component - Privacy-Preserving DCA Bot Brand Identity
 * 
 * Minimal SVG logomark featuring concentric shield with keyhole
 * Represents security, privacy, and protection of user data
 * Uses currentColor for theme adaptability
 */

import React from 'react';

interface LogoMarkProps {
  className?: string;
  size?: number;
  variant?: 'default' | 'simple';
}

export const LogoMark: React.FC<LogoMarkProps> = ({ 
  className = '', 
  size = 32,
  variant = 'default'
}) => {
  if (variant === 'simple') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Privacy DCA Bot Logo"
      >
        {/* Simplified shield for favicon */}
        <path
          d="M16 2L8 6v8c0 5 3.5 9.5 8 11 4.5-1.5 8-6 8-11V6l-8-4z"
          fill="currentColor"
          opacity="0.9"
        />
        <circle
          cx="16"
          cy="14"
          r="3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <rect
          x="15"
          y="16"
          width="2"
          height="4"
          fill="currentColor"
          rx="1"
          opacity="0.7"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Privacy DCA Bot Logo"
    >
      {/* Outer shield - represents protection */}
      <path
        d="M20 2L8 7v12c0 7.5 5 14 12 16 7-2 12-8.5 12-16V7L20 2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
      
      {/* Inner shield - layered security */}
      <path
        d="M20 6L12 9.5v9c0 5 3 9 8 10.5 5-1.5 8-5.5 8-10.5v-9L20 6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.6"
      />
      
      {/* Keyhole circle - privacy access */}
      <circle
        cx="20"
        cy="18"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.9"
      />
      
      {/* Keyhole opening - controlled access */}
      <path
        d="M18.5 21h3v4c0 0.8-0.7 1.5-1.5 1.5s-1.5-0.7-1.5-1.5v-4z"
        fill="currentColor"
        opacity="0.9"
      />
      
      {/* Subtle inner glow effect */}
      <circle
        cx="20"
        cy="18"
        r="2"
        fill="currentColor"
        opacity="0.3"
      />
    </svg>
  );
};

export default LogoMark;