/**
 * Vault Illustration - Abstract representation of secure token storage
 * 
 * Used for empty states and explanatory content
 * Shows vault door with token chips representing DCA assets
 */

import React from 'react';
import { motion } from 'framer-motion';

interface IllustrationVaultProps {
  className?: string;
  animated?: boolean;
}

export const IllustrationVault: React.FC<IllustrationVaultProps> = ({ 
  className = '',
  animated = false 
}) => {
  const MotionPath = animated ? motion.path : 'path';
  const MotionCircle = animated ? motion.circle : 'circle';

  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Secure Vault Illustration"
    >
      {/* Vault background */}
      <rect
        x="20"
        y="30"
        width="80"
        height="70"
        rx="8"
        fill="currentColor"
        opacity="0.1"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.3"
      />
      
      {/* Vault door */}
      <MotionPath
        d="M30 40h60v50c0 4.4-3.6 8-8 8H38c-4.4 0-8-3.6-8-8V40z"
        fill="currentColor"
        opacity="0.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.5"
        {...(animated && {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 0.2 },
          transition: { duration: 1, delay: 0.2 }
        })}
      />
      
      {/* Vault handle/lock */}
      <MotionCircle
        cx="70"
        cy="65"
        r="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.7"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.7 },
          transition: { duration: 0.5, delay: 0.8 }
        })}
      />
      
      {/* Inner lock mechanism */}
      <MotionCircle
        cx="70"
        cy="65"
        r="6"
        fill="currentColor"
        opacity="0.4"
        {...(animated && {
          initial: { scale: 0 },
          animate: { scale: 1 },
          transition: { duration: 0.3, delay: 1.2 }
        })}
      />
      
      {/* Token chips floating around vault */}
      <MotionCircle
        cx="25"
        cy="20"
        r="6"
        fill="currentColor"
        opacity="0.6"
        {...(animated && {
          initial: { y: 20, opacity: 0 },
          animate: { y: 0, opacity: 0.6 },
          transition: { duration: 0.6, delay: 0.4 }
        })}
      />
      
      <MotionCircle
        cx="95"
        cy="25"
        r="4"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { y: 15, opacity: 0 },
          animate: { y: 0, opacity: 0.5 },
          transition: { duration: 0.6, delay: 0.6 }
        })}
      />
      
      <MotionCircle
        cx="105"
        cy="60"
        r="5"
        fill="currentColor"
        opacity="0.4"
        {...(animated && {
          initial: { x: 15, opacity: 0 },
          animate: { x: 0, opacity: 0.4 },
          transition: { duration: 0.6, delay: 0.8 }
        })}
      />
      
      {/* USDC label on token */}
      <text
        x="25"
        y="24"
        fontSize="6"
        fill="currentColor"
        textAnchor="middle"
        opacity="0.8"
        fontWeight="600"
      >
        USDC
      </text>
      
      {/* ETH label on token */}
      <text
        x="105"
        y="64"
        fontSize="5"
        fill="currentColor"
        textAnchor="middle"
        opacity="0.8"
        fontWeight="600"
      >
        ETH
      </text>
      
      {/* Subtle connecting lines showing flow */}
      {animated && (
        <>
          <motion.path
            d="M31 26 L45 45"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.3"
            strokeDasharray="2,2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, delay: 1.0 }}
          />
          <motion.path
            d="M100 60 L85 55"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.3"
            strokeDasharray="2,2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, delay: 1.2 }}
          />
        </>
      )}
    </svg>
  );
};

export default IllustrationVault;