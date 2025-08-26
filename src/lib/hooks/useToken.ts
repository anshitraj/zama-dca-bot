/**
 * Token balance and allowance hooks for Privacy-Preserving DCA Bot
 * Handles USDC and WETH balances, approvals, and transfers
 */

import useSWR from "swr";
import { ethers } from "ethers";
import { getProvider, getSigner } from "../ethersProvider";
import { ADDRESSES, DECIMALS, IS_DEMO } from "@/constants/addresses";

// Import ERC20 ABI
import ERC20ABI from "../contracts/erc20.abi.json";

/**
 * SWR configuration for token data
 */
const TOKEN_SWR_CONFIG = {
  refreshInterval: 10000, // 10 seconds
  revalidateOnFocus: true,
  errorRetryCount: 2,
  errorRetryInterval: 3000,
};

/**
 * Demo balances for testing
 */
const DEMO_BALANCES = {
  usdc: 5000n * 10n ** BigInt(DECIMALS.USDC), // 5k USDC
  weth: 2n * 10n ** BigInt(DECIMALS.WETH), // 2 WETH
};

/**
 * Get ERC20 contract instance
 */
const getTokenContract = async (tokenAddress: string, withSigner = false) => {
  if (withSigner) {
    const signer = await getSigner();
    return new ethers.Contract(tokenAddress, ERC20ABI, signer);
  } else {
    const provider = getProvider();
    return new ethers.Contract(tokenAddress, ERC20ABI, provider);
  }
};

/**
 * Generic token balance fetcher
 */
const fetchTokenBalance = async (
  tokenAddress: string,
  userAddress: string
): Promise<bigint> => {
  if (IS_DEMO) {
    // Return demo balances
    if (tokenAddress === ADDRESSES.USDC) return DEMO_BALANCES.usdc;
    if (tokenAddress === ADDRESSES.WETH) return DEMO_BALANCES.weth;
    return 0n;
  }

  try {
    const contract = await getTokenContract(tokenAddress);
    const balance = await contract.balanceOf(userAddress);
    return BigInt(balance.toString());
  } catch (error) {
    console.error(`Failed to fetch balance for ${tokenAddress}:`, error);
    return 0n;
  }
};

/**
 * Generic allowance fetcher
 */
const fetchTokenAllowance = async (
  tokenAddress: string,
  ownerAddress: string,
  spenderAddress: string
): Promise<bigint> => {
  if (IS_DEMO) {
    // Return demo allowance (half of balance)
    const balance = await fetchTokenBalance(tokenAddress, ownerAddress);
    return balance / 2n;
  }

  try {
    const contract = await getTokenContract(tokenAddress);
    const allowance = await contract.allowance(ownerAddress, spenderAddress);
    return BigInt(allowance.toString());
  } catch (error) {
    console.error(`Failed to fetch allowance for ${tokenAddress}:`, error);
    return 0n;
  }
};

/**
 * Hook to get user's USDC balance
 */
export const useAccountUsdc = (userAddress?: string) => {
  return useSWR(
    userAddress ? `token:usdc:balance:${userAddress}` : null,
    () => fetchTokenBalance(ADDRESSES.USDC, userAddress!),
    {
      ...TOKEN_SWR_CONFIG,
      fallbackData: 0n,
    }
  );
};

/**
 * Hook to get user's WETH balance
 */
export const useAccountWeth = (userAddress?: string) => {
  return useSWR(
    userAddress ? `token:weth:balance:${userAddress}` : null,
    () => fetchTokenBalance(ADDRESSES.WETH, userAddress!),
    {
      ...TOKEN_SWR_CONFIG,
      fallbackData: 0n,
    }
  );
};

/**
 * Hook to get vault's USDC balance
 */
export const useVaultUsdc = () => {
  return useSWR(
    `token:usdc:vault:balance`,
    () => fetchTokenBalance(ADDRESSES.USDC, ADDRESSES.VAULT),
    {
      ...TOKEN_SWR_CONFIG,
      fallbackData: 0n,
    }
  );
};

/**
 * Hook to get USDC allowance for vault
 */
export const useUsdcAllowance = (userAddress?: string) => {
  return useSWR(
    userAddress
      ? `token:usdc:allowance:${userAddress}:${ADDRESSES.VAULT}`
      : null,
    () => fetchTokenAllowance(ADDRESSES.USDC, userAddress!, ADDRESSES.VAULT),
    {
      ...TOKEN_SWR_CONFIG,
      fallbackData: 0n,
    }
  );
};

/**
 * Hook for USDC approval operations
 */
export const useUsdcApproval = () => {
  const approveUsdc = async (
    amount: bigint
  ): Promise<{ success: boolean; txHash?: string; error?: string }> => {
    try {
      if (IS_DEMO) {
        // Simulate approval in demo mode
        await new Promise((resolve) => setTimeout(resolve, 2000));
        return { success: true, txHash: "0xdemo..." };
      }

      const signer = await getSigner();
      const contract = await getTokenContract(ADDRESSES.USDC, true);

      console.log(`Approving ${amount} USDC for vault ${ADDRESSES.VAULT}`);

      const tx = await contract.approve(ADDRESSES.VAULT, amount.toString());
      const receipt = await tx.wait();

      return { success: true, txHash: receipt.hash };
    } catch (error: any) {
      console.error("USDC approval failed:", error);
      return {
        success: false,
        error: error.reason || error.message || "Approval failed",
      };
    }
  };

  return { approveUsdc };
};

/**
 * Hook to check if approval is needed for a specific amount
 */
export const useApprovalStatus = (
  userAddress?: string,
  requiredAmount?: bigint
) => {
  const { data: allowance, mutate, ...rest } = useUsdcAllowance(userAddress);

  const needsApproval = requiredAmount ? allowance < requiredAmount : false;
  const isFullyApproved = requiredAmount ? allowance >= requiredAmount : false;

  // Calculate approval state
  let approvalState: "none" | "partial" | "sufficient" = "none";
  if (allowance === 0n) {
    approvalState = "none";
  } else if (needsApproval) {
    approvalState = "partial";
  } else {
    approvalState = "sufficient";
  }

  return {
    allowance,
    needsApproval,
    isFullyApproved,
    approvalState,
    refreshAllowance: mutate,
    ...rest,
  };
};

/**
 * Hook to get comprehensive token information
 */
export const useTokenInfo = (userAddress?: string) => {
  const { data: usdcBalance, mutate: mutateUsdcBalance } =
    useAccountUsdc(userAddress);
  const { data: wethBalance, mutate: mutateWethBalance } =
    useAccountWeth(userAddress);
  const { data: usdcAllowance, mutate: mutateUsdcAllowance } =
    useUsdcAllowance(userAddress);

  const refreshAll = async () => {
    await Promise.all([
      mutateUsdcBalance(),
      mutateWethBalance(),
      mutateUsdcAllowance(),
    ]);
  };

  return {
    usdc: {
      balance: usdcBalance,
      allowance: usdcAllowance,
      decimals: DECIMALS.USDC,
    },
    weth: {
      balance: wethBalance,
      decimals: DECIMALS.WETH,
    },
    refreshAll,
  };
};

/**
 * Hook for token operations (approve, transfer, etc.)
 */
export const useTokenOperations = () => {
  const { approveUsdc } = useUsdcApproval();

  // Maximum approval (effectively unlimited)
  const MAX_APPROVAL = 2n ** 256n - 1n;

  const approveMax = async (): Promise<{
    success: boolean;
    txHash?: string;
    error?: string;
  }> => {
    return await approveUsdc(MAX_APPROVAL);
  };

  const approveExact = async (
    amount: bigint
  ): Promise<{ success: boolean; txHash?: string; error?: string }> => {
    return await approveUsdc(amount);
  };

  return {
    approveUsdc,
    approveMax,
    approveExact,
    MAX_APPROVAL,
  };
};
