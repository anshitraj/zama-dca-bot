/**
 * Section component for Privacy-Preserving DCA Bot
 * Provides consistent layout and spacing with optional glass effects
 */

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SectionProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  glass?: boolean;
  fullWidth?: boolean;
}

export const Section = ({
  title,
  subtitle,
  children,
  className = '',
  glass = false,
  fullWidth = false
}: SectionProps) => {
  const containerClasses = fullWidth 
    ? 'w-full' 
    : 'container mx-auto px-6';

  const sectionClasses = glass 
    ? `glass-card border-card-border/30 p-8 ${className}` 
    : className;

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`${containerClasses} py-8`}
    >
      <div className={sectionClasses}>
        {/* Header */}
        {(title || subtitle) && (
          <div className="mb-8 text-center">
            {title && (
              <h2 className="text-3xl font-bold text-foreground mb-3">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>
        )}
        
        {/* Content */}
        {children}
      </div>
    </motion.section>
  );
};