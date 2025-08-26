/**
 * Success Illustration - Confetti arcs with checkmark
 * 
 * Used for successful transaction confirmations and completed actions
 * Provides delightful feedback for user achievements
 */

import React from 'react';
import { motion } from 'framer-motion';

interface IllustrationSuccessProps {
  className?: string;
  animated?: boolean;
}

export const IllustrationSuccess: React.FC<IllustrationSuccessProps> = ({ 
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
      aria-label="Success Celebration Illustration"
    >
      {/* Central success circle */}
      <MotionCircle
        cx="60"
        cy="60"
        r="25"
        fill="currentColor"
        opacity="0.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.6"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.6 },
          transition: { duration: 0.6, type: "spring", bounce: 0.3 }
        })}
      />
      
      {/* Checkmark */}
      <MotionPath
        d="M48 60l8 8 16-16"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.9"
        {...(animated && {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 0.9 },
          transition: { duration: 0.8, delay: 0.3 }
        })}
      />
      
      {/* Confetti pieces - left side */}
      <MotionPath
        d="M20 30l8 4-4 8-8-4z"
        fill="currentColor"
        opacity="0.7"
        {...(animated && {
          initial: { scale: 0, rotate: 0, opacity: 0 },
          animate: { scale: 1, rotate: 45, opacity: 0.7 },
          transition: { duration: 0.5, delay: 0.8 }
        })}
      />
      
      <MotionCircle
        cx="25"
        cy="55"
        r="3"
        fill="currentColor"
        opacity="0.6"
        {...(animated && {
          initial: { scale: 0, x: 20, y: -10, opacity: 0 },
          animate: { scale: 1, x: 0, y: 0, opacity: 0.6 },
          transition: { duration: 0.6, delay: 1.0 }
        })}
      />
      
      <MotionPath
        d="M15 75l6 2-2 6-6-2z"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { scale: 0, rotate: 0, opacity: 0 },
          animate: { scale: 1, rotate: -30, opacity: 0.5 },
          transition: { duration: 0.5, delay: 1.2 }
        })}
      />
      
      {/* Confetti pieces - right side */}
      <MotionPath
        d="M92 35l8 4-4 8-8-4z"
        fill="currentColor"
        opacity="0.6"
        {...(animated && {
          initial: { scale: 0, rotate: 0, opacity: 0 },
          animate: { scale: 1, rotate: -45, opacity: 0.6 },
          transition: { duration: 0.5, delay: 0.9 }
        })}
      />
      
      <MotionCircle
        cx="95"
        cy="65"
        r="4"
        fill="currentColor"
        opacity="0.7"
        {...(animated && {
          initial: { scale: 0, x: -20, y: -10, opacity: 0 },
          animate: { scale: 1, x: 0, y: 0, opacity: 0.7 },
          transition: { duration: 0.6, delay: 1.1 }
        })}
      />
      
      <MotionPath
        d="M100 85l6 2-2 6-6-2z"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { scale: 0, rotate: 0, opacity: 0 },
          animate: { scale: 1, rotate: 60, opacity: 0.5 },
          transition: { duration: 0.5, delay: 1.3 }
        })}
      />
      
      {/* Confetti pieces - top */}
      <MotionCircle
        cx="45"
        cy="25"
        r="2"
        fill="currentColor"
        opacity="0.6"
        {...(animated && {
          initial: { scale: 0, y: 20, opacity: 0 },
          animate: { scale: 1, y: 0, opacity: 0.6 },
          transition: { duration: 0.5, delay: 1.0 }
        })}
      />
      
      <MotionCircle
        cx="75"
        cy="20"
        r="3"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { scale: 0, y: 25, opacity: 0 },
          animate: { scale: 1, y: 0, opacity: 0.5 },
          transition: { duration: 0.5, delay: 1.2 }
        })}
      />
      
      {/* Radiating lines for sparkle effect */}
      {animated && (
        <>
          <motion.path
            d="M60 20 L60 10"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.4 }}
            transition={{ duration: 0.3, delay: 1.5 }}
          />
          <motion.path
            d="M85 35 L92 28"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.4 }}
            transition={{ duration: 0.3, delay: 1.6 }}
          />
          <motion.path
            d="M100 60 L110 60"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.4 }}
            transition={{ duration: 0.3, delay: 1.7 }}
          />
          <motion.path
            d="M35 35 L28 28"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.4 }}
            transition={{ duration: 0.3, delay: 1.8 }}
          />
        </>
      )}
    </svg>
  );
};

export default IllustrationSuccess;