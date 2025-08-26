/**
 * Formatting utilities for the Privacy-Preserving DCA Bot
 * Handles token amounts, percentages, and display formatting
 */

import { DECIMALS } from './addresses';

/**
 * Format token amounts for display
 */
export const formatTokenAmount = (
  amount: bigint,
  decimals: number,
  options: {
    maxDecimals?: number;
    showSymbol?: boolean;
    symbol?: string;
    compact?: boolean;
  } = {}
): string => {
  const {
    maxDecimals = 6,
    showSymbol = false,
    symbol = '',
    compact = false
  } = options;

  const divisor = 10n ** BigInt(decimals);
  const wholePart = amount / divisor;
  const fractionalPart = amount % divisor;

  let formattedNumber: string;

  if (compact && wholePart >= 1000000n) {
    // Format as millions (M) or thousands (K)
    if (wholePart >= 1000000n) {
      const millions = Number(wholePart) / 1000000;
      formattedNumber = `${millions.toFixed(1)}M`;
    } else if (wholePart >= 1000n) {
      const thousands = Number(wholePart) / 1000;
      formattedNumber = `${thousands.toFixed(1)}K`;
    } else {
      formattedNumber = wholePart.toString();
    }
  } else if (compact && wholePart >= 1000n) {
    // Handle thousands case separately
    const thousands = Number(wholePart) / 1000;
    formattedNumber = `${thousands.toFixed(1)}K`;
  } else {
    // Standard formatting with decimals
    const fractionalStr = fractionalPart.toString().padStart(decimals, '0');
    const trimmedFractional = fractionalStr.slice(0, maxDecimals).replace(/0+$/, '');
    
    if (trimmedFractional) {
      formattedNumber = `${wholePart}.${trimmedFractional}`;
    } else {
      formattedNumber = wholePart.toString();
    }
  }

  // Add thousands separators for readability
  if (!compact) {
    formattedNumber = Number(formattedNumber).toLocaleString('en-US', {
      maximumFractionDigits: maxDecimals
    });
  }

  return showSymbol ? `${formattedNumber} ${symbol}` : formattedNumber;
};

/**
 * Format USDC amounts specifically
 */
export const formatUSDC = (amount: bigint, options?: { compact?: boolean; maxDecimals?: number }) => {
  return formatTokenAmount(amount, DECIMALS.USDC, {
    ...options,
    showSymbol: true,
    symbol: 'USDC'
  });
};

/**
 * Format WETH amounts specifically
 */
export const formatWETH = (amount: bigint, options?: { compact?: boolean; maxDecimals?: number }) => {
  return formatTokenAmount(amount, DECIMALS.WETH, {
    ...options,
    showSymbol: true,
    symbol: 'WETH'
  });
};

/**
 * Parse user input to token amount (BigInt)
 */
export const parseTokenAmount = (input: string, decimals: number): bigint => {
  if (!input || input.trim() === '') return 0n;
  
  // Remove any non-numeric characters except decimal point
  const cleaned = input.replace(/[^\d.]/g, '');
  
  // Split on decimal point
  const [whole, fractional = ''] = cleaned.split('.');
  
  // Ensure we don't exceed the decimal places
  const truncatedFractional = fractional.slice(0, decimals);
  
  // Convert to BigInt
  const wholePart = BigInt(whole || '0');
  const fractionalPart = BigInt(truncatedFractional.padEnd(decimals, '0'));
  
  return wholePart * (10n ** BigInt(decimals)) + fractionalPart;
};

/**
 * Format percentage values
 */
export const formatPercentage = (value: number, decimals: number = 2): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Format time durations (e.g., "5 minutes ago", "2 hours")
 */
export const formatDuration = (seconds: number | bigint): string => {
  const secondsNum = typeof seconds === 'bigint' ? Number(seconds) : seconds;
  if (secondsNum < 60) return `${secondsNum}s`;
  if (secondsNum < 3600) return `${Math.floor(secondsNum / 60)}m`;
  if (secondsNum < 86400) return `${Math.floor(secondsNum / 3600)}h`;
  return `${Math.floor(secondsNum / 86400)}d`;
};

/**
 * Format transaction hashes for display
 */
export const formatTxHash = (hash: string, length: number = 8): string => {
  if (!hash) return '';
  return `${hash.slice(0, length)}...${hash.slice(-4)}`;
};

/**
 * Format addresses for display
 */
export const formatAddress = (address: string, length: number = 6): string => {
  if (!address) return '';
  return `${address.slice(0, length)}...${address.slice(-4)}`;
};

/**
 * Format USD values (for approximate display only)
 */
export const formatUSD = (amount: number, options?: { compact?: boolean }): string => {
  if (options?.compact && amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  } else if (options?.compact && amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}K`;
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};