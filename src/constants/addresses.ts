/**
 * Contract addresses and configuration for the Privacy-Preserving DCA Bot
 * These are read from environment variables with runtime validation
 */

// Environment variable validation with fallbacks for demo mode
const getEnvVar = (key: string, fallback?: string): string => {
  const value = import.meta.env[key] || fallback;
  if (!value) {
    console.warn(`Missing environment variable: ${key}`);
    return '';
  }
  return value;
};

export const NETWORK = getEnvVar('VITE_NETWORK', 'sepolia');

export const ADDRESSES = {
  // Main DCA Vault Contract
  VAULT: getEnvVar('VITE_VAULT_ADDRESS', '0x0000000000000000000000000000000000000000'),
  
  // Token addresses on Sepolia
  USDC: getEnvVar('VITE_USDC_ADDRESS', '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238'),
  WETH: getEnvVar('VITE_WETH_ADDRESS', '0xfff9976782d46CC05630D1f6eBAb18b2324d6B14'),
  
  // Uniswap Router for swaps
  UNISWAP_ROUTER: getEnvVar('VITE_UNISWAP_ROUTER', '0xeE567Fe1712Faf6149d80dA1E6934E354124CfE3'),
} as const;

export const RPC_URL = getEnvVar('VITE_RPC_URL', 'https://sepolia.infura.io/v3/YOUR_KEY');

// Chain configuration
export const CHAIN_ID = 11155111; // Sepolia testnet

// Token decimals
export const DECIMALS = {
  USDC: 6,
  WETH: 18,
} as const;

// Contract configuration
export const CONTRACT_CONFIG = {
  // Maximum USDC amount for single intent (scaled)
  MAX_INTENT_AMOUNT: 1_000_000n * 10n ** BigInt(DECIMALS.USDC), // 1M USDC
  
  // Minimum USDC amount for single intent (scaled)
  MIN_INTENT_AMOUNT: 1n * 10n ** BigInt(DECIMALS.USDC), // 1 USDC
  
  // Scaling factor for FHE operations (typically 1e6 for precision)
  FHE_SCALE: 1_000_000n,
} as const;

// Demo mode check
export const IS_DEMO = import.meta.env.VITE_DEMO_MODE === 'true' || 
                      new URLSearchParams(window.location.search).get('demo') === '1';

// Validation function to check if addresses are properly configured
export const validateAddresses = (): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!ADDRESSES.VAULT || ADDRESSES.VAULT === '0x0000000000000000000000000000000000000000') {
    errors.push('Vault address not configured');
  }
  
  if (!RPC_URL || RPC_URL.includes('YOUR_KEY')) {
    errors.push('RPC URL not properly configured');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};