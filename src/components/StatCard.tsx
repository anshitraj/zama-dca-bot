/**
 * StatCard component for Privacy-Preserving DCA Bot
 * Displays key metrics with glassmorphism design and animations
 */

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardProps {
  title: string;
  value: string | ReactNode;
  subtext?: string;
  icon: LucideIcon;
  isLoading?: boolean;
  variant?: 'default' | 'success' | 'warning' | 'private';
  className?: string;
  onClick?: () => void;
}

export const StatCard = ({
  title,
  value,
  subtext,
  icon: Icon,
  isLoading = false,
  variant = 'default',
  className = '',
  onClick
}: StatCardProps) => {
  const variantStyles = {
    default: 'hover:glow-primary',
    success: 'hover:glow-success border-success/20',
    warning: 'hover:shadow-warning border-warning/20',
    private: 'hover:glow-primary border-primary/30 bg-gradient-to-br from-primary/5 to-transparent'
  };

  const iconStyles = {
    default: 'text-primary',
    success: 'text-success',
    warning: 'text-warning',
    private: 'text-primary'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: onClick ? 1.02 : 1 }}
      className={onClick ? 'cursor-pointer' : ''}
      onClick={onClick}
    >
      <Card className={`glass-card border-card-border/50 ${variantStyles[variant]} ${className} transition-all duration-300`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {/* Title */}
              <p className="text-sm font-medium text-muted-foreground mb-2">
                {title}
              </p>
              
              {/* Value */}
              <div className="mb-1">
                {isLoading ? (
                  <Skeleton className="h-8 w-32 bg-muted/20" />
                ) : (
                  <div className="text-2xl font-bold font-mono text-foreground">
                    {value}
                  </div>
                )}
              </div>
              
              {/* Subtext */}
              {subtext && (
                <p className="text-xs text-muted-foreground">
                  {subtext}
                </p>
              )}
            </div>
            
            {/* Icon */}
            <div className={`p-3 rounded-xl bg-card-glass/50 ${iconStyles[variant]}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};