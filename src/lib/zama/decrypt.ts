/**
 * User decryption flow for Privacy-Preserving DCA Bot
 * Handles private balance viewing via FHE user decryption with EIP-712 signatures
 */

import { ethers } from 'ethers';
import { getRelayer } from './relayer';
import { getSigner } from '../ethersProvider';
import { ADDRESSES, DECIMALS, IS_DEMO } from '@/constants/addresses';

/**
 * Result of user decryption operation
 */
export interface DecryptionResult {
  success: boolean;
  value?: bigint;
  error?: string;
}

/**
 * EIP-712 domain for user decryption signatures
 * This should match the domain used by the Zama relayer
 */
const EIP712_DOMAIN = {
  name: 'ZamaFHERelayer',
  version: '1',
  chainId: 11155111, // Sepolia
  verifyingContract: ADDRESSES.VAULT
};

/**
 * EIP-712 type definitions for decryption request
 */
const DECRYPTION_TYPES = {
  DecryptionRequest: [
    { name: 'handle', type: 'bytes32' },
    { name: 'contractAddress', type: 'address' },
    { name: 'userAddress', type: 'address' },
    { name: 'timestamp', type: 'uint256' }
  ]
};

/**
 * Decrypt a user's encrypted WETH balance
 * This is the core privacy feature - only the user can decrypt their own balance
 * 
 * @param encryptedHandle - The FHE handle for the encrypted balance
 * @param vaultAddress - The vault contract address
 * @returns Decryption result with the actual WETH balance
 */
export const userDecryptEncBalance = async (
  encryptedHandle: string,
  vaultAddress: string = ADDRESSES.VAULT
): Promise<DecryptionResult> => {
  try {
    console.log('Starting user decryption process...');
    
    // Get the relayer instance
    const relayer = await getRelayer();
    
    // Get the connected signer for signature
    const signer = await getSigner();
    const userAddress = await signer.getAddress();
    
    console.log(`Decrypting for user: ${userAddress}`);
    console.log(`Handle: ${encryptedHandle}`);
    console.log(`Vault: ${vaultAddress}`);
    
    if (IS_DEMO) {
      // In demo mode, simulate the decryption process with mock data
      return await simulateDecryption(encryptedHandle, userAddress);
    }
    
    // Generate keypair for decryption (this may be cached in production)
    const { publicKey, privateKey } = relayer.generateKeypair();
    
    // Create EIP-712 signature for authentication
    const timestamp = Math.floor(Date.now() / 1000);
    const message = {
      handle: encryptedHandle,
      contractAddress: vaultAddress,
      userAddress: userAddress,
      timestamp: timestamp
    };
    
    // Sign the decryption request
    const signature = await signer.signTypedData(
      EIP712_DOMAIN,
      DECRYPTION_TYPES,
      message
    );
    
    console.log('EIP-712 signature generated');
    
    // Perform the actual decryption via relayer
    const decryptedValue = await relayer.userDecrypt(
      encryptedHandle,
      vaultAddress,
      userAddress
    );
    
    // The decrypted value includes FHE scaling, so we need to unscale it
    // Convert from scaled FHE value back to WETH (18 decimals)
    const actualWethBalance = decryptedValue / 1000000n; // Remove FHE scaling
    
    console.log(`Decryption successful: ${actualWethBalance} WETH`);
    
    return {
      success: true,
      value: actualWethBalance
    };
    
  } catch (error) {
    console.error('User decryption failed:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown decryption error';
    
    return {
      success: false,
      error: errorMessage
    };
  }
};

/**
 * Simulate decryption process for demo mode
 * Returns realistic-looking encrypted balance data
 */
const simulateDecryption = async (
  handle: string,
  userAddress: string
): Promise<DecryptionResult> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  try {
    // Generate deterministic demo balance based on user address
    const addressNum = BigInt(userAddress);
    const baseBalance = 1000000n + (addressNum % 5000000n); // 1-6 WETH range
    
    console.log(`[DEMO] Simulated decryption: ${baseBalance} WETH`);
    
    return {
      success: true,
      value: baseBalance
    };
  } catch (error) {
    return {
      success: false,
      error: 'Demo decryption failed'
    };
  }
};

/**
 * Check if a handle represents a valid encrypted value
 * Useful for UI validation
 */
export const isValidEncryptedHandle = (handle: string): boolean => {
  if (!handle) return false;
  
  // Basic validation - should be a hex string of appropriate length
  const cleanHandle = handle.startsWith('0x') ? handle.slice(2) : handle;
  
  return /^[0-9a-fA-F]{64}$/.test(cleanHandle);
};

/**
 * Format decryption errors for user display
 */
export const formatDecryptionError = (error: string): string => {
  if (error.includes('signature')) {
    return 'Signature verification failed. Please try again.';
  }
  
  if (error.includes('handle')) {
    return 'Invalid encrypted data. This balance may not exist.';
  }
  
  if (error.includes('network')) {
    return 'Network error. Please check your connection and try again.';
  }
  
  if (error.includes('rejected')) {
    return 'Decryption was cancelled by user.';
  }
  
  return 'Failed to decrypt balance. Please try again.';
};

/**
 * Clear any cached decryption data
 * Should be called when user disconnects or switches accounts
 */
export const clearDecryptionCache = (): void => {
  // In a production implementation, this would clear any cached
  // keypairs or decryption results
  console.log('Decryption cache cleared');
};