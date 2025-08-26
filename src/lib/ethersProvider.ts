/**
 * Ethers.js provider configuration for Privacy-Preserving DCA Bot
 * Handles wallet connection and blockchain interactions
 */

import { ethers } from 'ethers';
import { RPC_URL, CHAIN_ID, IS_DEMO } from '@/constants/addresses';

// Global provider instance
let provider: ethers.Provider | null = null;
let signer: ethers.Signer | null = null;

/**
 * Get or create the ethers provider
 */
export const getProvider = (): ethers.Provider => {
  if (!provider) {
    if (IS_DEMO) {
      // Use a mock provider for demo mode
      provider = new ethers.JsonRpcProvider('https://ethereum-sepolia-rpc.publicnode.com');
    } else {
      provider = new ethers.JsonRpcProvider(RPC_URL);
    }
  }
  return provider;
};

/**
 * Get the connected wallet signer
 */
export const getSigner = async (): Promise<ethers.Signer> => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No wallet detected. Please install MetaMask or another Web3 wallet.');
  }

  // Request account access
  await window.ethereum.request({ method: 'eth_requestAccounts' });
  
  const web3Provider = new ethers.BrowserProvider(window.ethereum);
  signer = await web3Provider.getSigner();
  
  // Verify we're on the correct network
  const network = await web3Provider.getNetwork();
  if (Number(network.chainId) !== CHAIN_ID) {
    throw new Error(`Please switch to Sepolia testnet (Chain ID: ${CHAIN_ID})`);
  }
  
  return signer;
};

/**
 * Get the current connected account address
 */
export const getAccount = async (): Promise<string | null> => {
  try {
    if (typeof window === 'undefined' || !window.ethereum) return null;
    
    const accounts = await window.ethereum.request({ 
      method: 'eth_accounts' 
    }) as string[];
    
    return accounts[0] || null;
  } catch (error) {
    console.error('Error getting account:', error);
    return null;
  }
};

/**
 * Connect wallet and return account address
 */
export const connectWallet = async (): Promise<string> => {
  try {
    const signer = await getSigner();
    const address = await signer.getAddress();
    return address;
  } catch (error) {
    console.error('Error connecting wallet:', error);
    throw error;
  }
};

/**
 * Check if wallet is connected
 */
export const isWalletConnected = async (): Promise<boolean> => {
  const account = await getAccount();
  return !!account;
};

/**
 * Switch to Sepolia network
 */
export const switchToSepolia = async (): Promise<void> => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No wallet detected');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${CHAIN_ID.toString(16)}` }],
    });
  } catch (switchError: any) {
    // This error code indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: `0x${CHAIN_ID.toString(16)}`,
              chainName: 'Sepolia Testnet',
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: 18,
              },
              rpcUrls: ['https://sepolia.infura.io/v3/'],
              blockExplorerUrls: ['https://sepolia.etherscan.io/'],
            },
          ],
        });
      } catch (addError) {
        throw new Error('Failed to add Sepolia network to wallet');
      }
    } else {
      throw new Error('Failed to switch to Sepolia network');
    }
  }
};

/**
 * Format transaction errors for user display
 */
export const formatTransactionError = (error: any): string => {
  if (error?.code === 4001) {
    return 'Transaction was rejected by user';
  }
  
  if (error?.message?.includes('insufficient funds')) {
    return 'Insufficient funds for transaction';
  }
  
  if (error?.message?.includes('gas')) {
    return 'Transaction failed due to gas issues';
  }
  
  if (error?.reason) {
    return error.reason;
  }
  
  if (error?.message) {
    return error.message;
  }
  
  return 'Transaction failed';
};

// Type declarations for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}