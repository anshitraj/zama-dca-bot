/**
 * PrivateBalance Component - Encrypted balance display with user decryption
 * 
 * Core privacy feature showing encrypted WETH balance
 * Uses blur effects and smooth animations for reveal
 * Requires user signature for decryption
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Unlock, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { useEncWethBalance } from '@/lib/hooks/useVault';
import { formatCurrency } from '@/constants/formatting';
import Skeleton from './Placeholder/Skeleton';

interface PrivateBalanceProps {
  userAddress?: string;
  className?: string;
}

export const PrivateBalance: React.FC<PrivateBalanceProps> = ({ 
  userAddress,
  className = ''
}) => {
  const [isDecrypted, setIsDecrypted] = useState(false);
  const [decryptedValue, setDecryptedValue] = useState<bigint | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const { toast } = useToast();

  const { 
    encryptedHandle, 
    decryptBalance, 
    refreshHandle, 
    isLoading, 
    error 
  } = useEncWethBalance(userAddress);

  const handleDecrypt = async () => {
    if (!encryptedHandle) {
      toast({
        title: "No encrypted balance found",
        description: "Submit a DCA intent first to see your encrypted balance.",
        variant: "destructive"
      });
      return;
    }

    setIsDecrypting(true);
    
    try {
      const result = await decryptBalance();
      
      if (result.success && result.value !== undefined) {
        setDecryptedValue(result.value);
        setIsDecrypted(true);
        
        toast({
          title: "Balance decrypted successfully",
          description: "Your private WETH balance is now visible.",
          variant: "default"
        });
      } else {
        throw new Error(result.error || 'Decryption failed');
      }
    } catch (error) {
      console.error('Decryption error:', error);
      toast({
        title: "Decryption failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleHide = () => {
    setIsDecrypted(false);
    setDecryptedValue(null);
  };

  const handleRefresh = async () => {
    setIsDecrypted(false);
    setDecryptedValue(null);
    await refreshHandle();
  };

  if (isLoading) {
    return (
      <Card className={`glass-card p-6 ${className}`}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-4 w-40" />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={`glass-card p-6 border-destructive/20 ${className}`}>
        <div className="flex items-center space-x-3 text-destructive">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <div>
            <p className="font-medium">Failed to load encrypted balance</p>
            <p className="text-sm opacity-80">Check your connection and try again</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRefresh}
          className="mt-4"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <Card className={`glass-card p-6 ${className}`}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h3 className="font-semibold text-foreground">Your WETH Balance</h3>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Lock className="w-4 h-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-xs text-sm">
                    Your balance is encrypted on-chain. Only you can decrypt it with your signature.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          
          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
            <Lock className="w-3 h-3 mr-1" />
            Private
          </Badge>
        </div>

        {/* Balance Display */}
        <div className="space-y-3">
          {!encryptedHandle ? (
            <div className="text-center py-8 text-muted-foreground">
              <Lock className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No encrypted balance found</p>
              <p className="text-sm">Submit a DCA intent to see your private balance</p>
            </div>
          ) : (
            <>
              {/* Encrypted/Decrypted Balance */}
              <motion.div
                className="relative"
                layout
                transition={{ duration: 0.3 }}
              >
                {isDecrypted && decryptedValue !== null ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, type: "spring" }}
                    className="space-y-2"
                  >
                    <div className="flex items-baseline space-x-2">
                      <span className="text-3xl font-mono font-bold numeric-display">
                        {formatCurrency(decryptedValue, 18, 'WETH')}
                      </span>
                      <Unlock className="w-5 h-5 text-success" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Decrypted balance (visible only to you)
                    </p>
                  </motion.div>
                ) : (
                  <div className="space-y-2">
                    <div className={`text-3xl font-mono font-bold numeric-display ${
                      isDecrypting ? 'animate-pulse' : 'privacy-blur'
                    }`}>
                      ••••••••
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {isDecrypting ? 'Decrypting your balance...' : 'Encrypted balance (sign to decrypt)'}
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-2">
                {!isDecrypted ? (
                  <Button
                    onClick={handleDecrypt}
                    disabled={isDecrypting}
                    className="bg-gradient-primary hover:opacity-90 flex items-center space-x-2"
                  >
                    {isDecrypting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                    <span>{isDecrypting ? 'Decrypting...' : 'Decrypt & View'}</span>
                  </Button>
                ) : (
                  <Button
                    onClick={handleHide}
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    <EyeOff className="w-4 h-4" />
                    <span>Hide Balance</span>
                  </Button>
                )}
                
                <Button
                  onClick={handleRefresh}
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  disabled={isDecrypting}
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Encrypted Handle Info */}
        {encryptedHandle && (
          <div className="pt-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground">
              Encrypted Handle: {encryptedHandle.slice(0, 8)}...{encryptedHandle.slice(-6)}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default PrivateBalance;