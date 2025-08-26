/**
 * SWR hooks for vault data management in Privacy-Preserving DCA Bot
 * Provides real-time data fetching with caching and revalidation
 */

import useSWR from "swr";
import { ethers } from "ethers";
import { getProvider } from "../ethersProvider";
import { ADDRESSES, IS_DEMO } from "@/constants/addresses";
import { userDecryptEncBalance } from "../zama/decrypt";

// Import ABIs
import VaultABI from "../contracts/DcaBatchVault.abi.json";

/**
 * SWR configuration for vault data
 */
const SWR_CONFIG = {
  refreshInterval: 15000, // 15 seconds
  revalidateOnFocus: true,
  errorRetryCount: 3,
  errorRetryInterval: 5000,
};

/**
 * Demo data for development and testing
 */
const DEMO_DATA = {
  pendingCount: 7,
  firstIntentTimestamp: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
  vaultUsdcBalance: 150000n * 10n ** 6n, // 150k USDC
};

/**
 * Contract instance fetcher
 */
const getVaultContract = () => {
  const provider = getProvider();
  return new ethers.Contract(ADDRESSES.VAULT, VaultABI, provider);
};

/**
 * Generic fetcher function for contract calls
 */
const contractFetcher = async (contractMethod: string): Promise<any> => {
  if (IS_DEMO) {
    // Return demo data based on method name
    switch (contractMethod) {
      case "pendingCount":
        return DEMO_DATA.pendingCount;
      case "firstIntentTimestamp":
        return DEMO_DATA.firstIntentTimestamp;
      case "usdcBalance":
        return DEMO_DATA.vaultUsdcBalance;
      default:
        return 0;
    }
  }

  try {
    const contract = getVaultContract();
    return await contract[contractMethod]();
  } catch (error) {
    console.error(`Contract call failed for ${contractMethod}:`, error);
    throw error;
  }
};

/**
 * Hook to get pending intent count
 * Shows how many intents are waiting to be batched
 */
export const usePendingCount = () => {
  return useSWR(
    "vault:pendingCount",
    async () => {
      if (IS_DEMO) {
        return DEMO_DATA.pendingCount;
      }

      try {
        const response = await fetch(
          "http://localhost:8787/vault/pending-intents"
        );
        const data = await response.json();
        return data.count;
      } catch (error) {
        console.error("Failed to fetch pending intents:", error);
        // Fallback to contract call
        return contractFetcher("pendingCount");
      }
    },
    {
      ...SWR_CONFIG,
      fallbackData: 0,
    }
  );
};

/**
 * Hook to get first intent timestamp
 * Used to calculate how long the current batch has been waiting
 */
export const useFirstIntentAge = () => {
  const { data: timestamp, ...rest } = useSWR(
    "vault:firstIntentTimestamp",
    () => contractFetcher("firstIntentTimestamp"),
    {
      ...SWR_CONFIG,
      fallbackData: 0,
    }
  );

  // Calculate age in seconds
  const ageInSeconds = timestamp
    ? Math.floor(Date.now() / 1000) - Number(timestamp)
    : 0;

  return {
    data: ageInSeconds,
    timestamp,
    ...rest,
  };
};

/**
 * Hook to get vault's USDC balance
 * This is public data showing total USDC available for swapping
 */
export const useVaultUsdc = () => {
  return useSWR("vault:usdcBalance", () => contractFetcher("usdcBalance"), {
    ...SWR_CONFIG,
    fallbackData: 0n,
  });
};

/**
 * Hook to get user's encrypted WETH balance with decryption capability
 * This is the core privacy feature - requires user interaction to decrypt
 */
export const useEncWethBalance = (userAddress?: string) => {
  const {
    data: encryptedHandle,
    error: fetchError,
    mutate: refreshHandle,
    ...rest
  } = useSWR(
    userAddress ? `vault:encWethBalance:${userAddress}` : null,
    async () => {
      if (IS_DEMO) {
        // Return a mock encrypted handle for demo
        return `0x${userAddress?.slice(2).padStart(64, "0")}`;
      }

      try {
        const contract = getVaultContract();
        return await contract.encWethBalanceOf(userAddress);
      } catch (error) {
        console.error("Failed to fetch encrypted balance:", error);
        throw error;
      }
    },
    {
      ...SWR_CONFIG,
      revalidateOnFocus: false, // Don't auto-refresh encrypted data
    }
  );

  /**
   * Decrypt the encrypted balance for display
   * This requires user signature and may take a few seconds
   */
  const decryptBalance = async (): Promise<{
    success: boolean;
    value?: bigint;
    error?: string;
  }> => {
    if (!encryptedHandle || !userAddress) {
      return { success: false, error: "No encrypted balance found" };
    }

    try {
      const result = await userDecryptEncBalance(
        encryptedHandle,
        ADDRESSES.VAULT
      );
      return result;
    } catch (error) {
      console.error("Decryption failed:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Decryption failed",
      };
    }
  };

  return {
    encryptedHandle,
    decryptBalance,
    refreshHandle,
    error: fetchError,
    ...rest,
  };
};

/**
 * Hook to get batch execution status
 * Combines pending count and age to show batch readiness
 */
export const useBatchStatus = () => {
  const { data: pendingCount, isLoading: pendingLoading } = usePendingCount();
  const { data: ageInSeconds, isLoading: ageLoading } = useFirstIntentAge();

  const isLoading = pendingLoading || ageLoading;

  // Calculate batch readiness (example thresholds)
  const BATCH_THRESHOLDS = {
    MIN_INTENTS: 5,
    MAX_AGE_HOURS: 24,
  };

  // Convert BigInt to number safely
  const pendingCountNum = pendingCount ? Number(pendingCount) : 0;
  const ageInSecondsNum = ageInSeconds ? Number(ageInSeconds) : 0;

  const readyByCount = pendingCountNum >= BATCH_THRESHOLDS.MIN_INTENTS;
  const readyByAge = ageInSecondsNum >= BATCH_THRESHOLDS.MAX_AGE_HOURS * 3600;
  const isReadyForExecution = readyByCount || readyByAge;

  // Calculate progress percentage
  const countProgress = Math.min(
    (pendingCountNum / BATCH_THRESHOLDS.MIN_INTENTS) * 100,
    100
  );
  const ageProgress = Math.min(
    (ageInSecondsNum / (BATCH_THRESHOLDS.MAX_AGE_HOURS * 3600)) * 100,
    100
  );
  const overallProgress = Math.max(countProgress, ageProgress);

  return {
    pendingCount,
    ageInSeconds,
    isReadyForExecution,
    countProgress,
    ageProgress,
    overallProgress,
    isLoading,
    thresholds: BATCH_THRESHOLDS,
  };
};

/**
 * Hook to refresh all vault data
 * Useful for triggering updates after transactions
 */
export const useRefreshVaultData = () => {
  const { mutate: mutatePending } = usePendingCount();
  const { mutate: mutateAge } = useFirstIntentAge();
  const { mutate: mutateUsdc } = useVaultUsdc();

  const refreshAll = async () => {
    await Promise.all([mutatePending(), mutateAge(), mutateUsdc()]);
  };

  return { refreshAll };
};
