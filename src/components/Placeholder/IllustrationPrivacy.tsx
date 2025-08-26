/**
 * Privacy Illustration - Eye with shield/lock motif
 * 
 * Represents the core privacy feature of the DCA bot
 * Used to explain how user data remains encrypted and private
 */

import React from 'react';
import { motion } from 'framer-motion';

interface IllustrationPrivacyProps {
  className?: string;
  animated?: boolean;
}

export const IllustrationPrivacy: React.FC<IllustrationPrivacyProps> = ({ 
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
      aria-label="Privacy Protection Illustration"
    >
      {/* Eye outline */}
      <MotionPath
        d="M20 60c20-30 40-30 40-30s20 0 40 30c-20 30-40 30-40 30s-20 0-40-30z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.6"
        {...(animated && {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 0.6 },
          transition: { duration: 1.2, delay: 0.2 }
        })}
      />
      
      {/* Eye iris */}
      <MotionCircle
        cx="60"
        cy="60"
        r="20"
        fill="currentColor"
        opacity="0.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.4"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.4 },
          transition: { duration: 0.6, delay: 0.8 }
        })}
      />
      
      {/* Eye pupil */}
      <MotionCircle
        cx="60"
        cy="60"
        r="8"
        fill="currentColor"
        opacity="0.7"
        {...(animated && {
          initial: { scale: 0 },
          animate: { scale: 1 },
          transition: { duration: 0.4, delay: 1.2 }
        })}
      />
      
      {/* Shield overlay representing protection */}
      <MotionPath
        d="M60 40L50 45v10c0 5 4 8 10 9 6-1 10-4 10-9V45l-10-5z"
        fill="currentColor"
        opacity="0.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.8"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.8 },
          transition: { duration: 0.8, delay: 1.0 }
        })}
      />
      
      {/* Lock icon in shield center */}
      <MotionCircle
        cx="60"
        cy="52"
        r="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.9"
        {...(animated && {
          initial: { scale: 0 },
          animate: { scale: 1 },
          transition: { duration: 0.3, delay: 1.6 }
        })}
      />
      
      <MotionPath
        d="M58 55h4v3c0 1-1 2-2 2s-2-1-2-2v-3z"
        fill="currentColor"
        opacity="0.9"
        {...(animated && {
          initial: { scale: 0 },
          animate: { scale: 1 },
          transition: { duration: 0.3, delay: 1.8 }
        })}
      />
      
      {/* Encrypted data dots around the eye */}
      <MotionCircle
        cx="30"
        cy="40"
        r="2"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.5 },
          transition: { duration: 0.3, delay: 2.0 }
        })}
      />
      
      <MotionCircle
        cx="90"
        cy="45"
        r="2"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.5 },
          transition: { duration: 0.3, delay: 2.2 }
        })}
      />
      
      <MotionCircle
        cx="25"
        cy="75"
        r="2"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.5 },
          transition: { duration: 0.3, delay: 2.4 }
        })}
      />
      
      <MotionCircle
        cx="95"
        cy="80"
        r="2"
        fill="currentColor"
        opacity="0.5"
        {...(animated && {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 0.5 },
          transition: { duration: 0.3, delay: 2.6 }
        })}
      />
      
      {/* Privacy rays emanating from shield */}
      {animated && (
        <>
          <motion.path
            d="M60 25 L60 15"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.4 }}
            transition={{ duration: 0.5, delay: 2.0 }}
          />
          <motion.path
            d="M75 35 L82 28"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.4 }}
            transition={{ duration: 0.5, delay: 2.2 }}
          />
          <motion.path
            d="M45 35 L38 28"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.4 }}
            transition={{ duration: 0.5, delay: 2.4 }}
          />
        </>
      )}
    </svg>
  );
};

export default IllustrationPrivacy;