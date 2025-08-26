/**
 * Fund Vault Page for Privacy-Preserving DCA Bot
 * Allows users to deposit USDC into the vault for DCA operations
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Wallet,
  DollarSign,
  TrendingUp,
  Shield,
  AlertCircle,
  CheckCircle,
  Loader2,
  Info,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { getAccount, getSigner } from "@/lib/ethersProvider";
import { useAccountUsdc, useVaultUsdc } from "@/lib/hooks/useToken";
import { formatUSDC } from "@/constants/formatting";
import { ADDRESSES } from "@/constants/addresses";

const FundPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [account, setAccount] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const {
    data: userUsdc,
    isLoading: userUsdcLoading,
    refetch: refetchUserUsdc,
  } = useAccountUsdc(account || undefined);
  const {
    data: vaultUsdc,
    isLoading: vaultLoading,
    refetch: refetchVaultUsdc,
  } = useVaultUsdc();

  useEffect(() => {
    getAccount().then(setAccount);
  }, []);

  const handleAmountChange = (value: string) => {
    // Only allow positive numbers
    const numValue = parseFloat(value);
    if (value === "" || (numValue >= 0 && numValue <= 1000000)) {
      setAmount(value);
    }
  };

  const validateDeposit = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!amount || parseFloat(amount) <= 0) {
      errors.push("Amount must be greater than 0");
    }

    const depositAmount = parseFloat(amount) || 0;
    const userBalance = userUsdc ? Number(userUsdc) / 1e6 : 0;

    if (depositAmount > userBalance) {
      errors.push(
        `Insufficient USDC balance. You have ${userBalance.toFixed(2)} USDC`
      );
    }

    if (depositAmount < 1) {
      errors.push("Minimum deposit is 1 USDC");
    }

    if (depositAmount > 1000000) {
      errors.push("Maximum deposit is 1,000,000 USDC");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  const handleApprove = async () => {
    if (!account) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to approve USDC.",
        variant: "destructive",
      });
      return;
    }

    const validation = validateDeposit();
    if (!validation.isValid) {
      toast({
        title: "Invalid amount",
        description: validation.errors.join(", "),
        variant: "destructive",
      });
      return;
    }

    setIsApproving(true);

    try {
      const signer = await getSigner();
      const usdcContract = new (await import("ethers")).Contract(
        ADDRESSES.USDC,
        [
          "function approve(address spender, uint256 amount) external returns (bool)",
        ],
        signer
      );

      const amountWei = BigInt(Math.floor(parseFloat(amount) * 1e6));

      const tx = await usdcContract.approve(ADDRESSES.VAULT, amountWei);
      await tx.wait();

      toast({
        title: "Approval successful!",
        description:
          "USDC has been approved for the vault. You can now deposit.",
        variant: "default",
      });
    } catch (error) {
      console.error("Approval failed:", error);
      toast({
        title: "Approval failed",
        description:
          error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsApproving(false);
    }
  };

  const handleDeposit = async () => {
    if (!account) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to deposit USDC.",
        variant: "destructive",
      });
      return;
    }

    const validation = validateDeposit();
    if (!validation.isValid) {
      toast({
        title: "Invalid amount",
        description: validation.errors.join(", "),
        variant: "destructive",
      });
      return;
    }

    setIsDepositing(true);

    try {
      const signer = await getSigner();
      const vaultContract = new (await import("ethers")).Contract(
        ADDRESSES.VAULT,
        ["function depositUSDC(uint256 amount) external"],
        signer
      );

      const amountWei = BigInt(Math.floor(parseFloat(amount) * 1e6));

      const tx = await vaultContract.depositUSDC(amountWei);
      await tx.wait();

      toast({
        title: "Deposit successful!",
        description: `${amount} USDC has been deposited to the vault.`,
        variant: "default",
      });

      // Refresh balances
      if (refetchUserUsdc) refetchUserUsdc();
      if (refetchVaultUsdc) refetchVaultUsdc();

      // Clear amount
      setAmount("");
    } catch (error) {
      console.error("Deposit failed:", error);
      toast({
        title: "Deposit failed",
        description:
          error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsDepositing(false);
    }
  };

  const getDepositPercentage = () => {
    if (!userUsdc || !amount) return 0;
    const userBalance = Number(userUsdc) / 1e6;
    const depositAmount = parseFloat(amount) || 0;
    return (depositAmount / userBalance) * 100;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <Section>
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-4">Fund the Vault</h1>
              <p className="text-muted-foreground">
                Deposit USDC to participate in privacy-preserving DCA operations
              </p>
            </div>

            <div className="space-y-6">
              {/* Balance Information */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Wallet className="mr-2 h-5 w-5 text-primary" />
                    Your Balances
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-muted/50 rounded-lg">
                      <div className="text-2xl font-bold text-primary">
                        {userUsdcLoading
                          ? "..."
                          : formatUSDC(userUsdc, { compact: true })}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Your USDC
                      </div>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-lg">
                      <div className="text-2xl font-bold text-success">
                        {vaultLoading
                          ? "..."
                          : formatUSDC(vaultUsdc, { compact: true })}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Vault USDC
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Deposit Form */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="mr-2 h-5 w-5 text-success" />
                    Deposit USDC
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount to deposit (USDC)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="100"
                      value={amount}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      min="1"
                      max="1000000"
                      step="0.01"
                    />
                    <p className="text-sm text-muted-foreground">
                      Available:{" "}
                      {userUsdcLoading
                        ? "..."
                        : formatUSDC(userUsdc, { compact: true })}{" "}
                      USDC
                    </p>
                  </div>

                  {/* Progress bar for deposit percentage */}
                  {amount && userUsdc && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Deposit percentage</span>
                        <span>{getDepositPercentage().toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(getDepositPercentage(), 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Quick amount buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    {[100, 500, 1000, 5000].map((quickAmount) => (
                      <Button
                        key={quickAmount}
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleAmountChange(quickAmount.toString())
                        }
                        disabled={
                          userUsdc ? Number(userUsdc) / 1e6 < quickAmount : true
                        }
                      >
                        ${quickAmount}
                      </Button>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-4">
                    <Button
                      onClick={handleApprove}
                      disabled={isApproving || !account || !amount}
                      variant="outline"
                      className="flex-1"
                    >
                      {isApproving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Approving...
                        </>
                      ) : (
                        <>
                          <Shield className="mr-2 h-4 w-4" />
                          Approve USDC
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={handleDeposit}
                      disabled={isDepositing || !account || !amount}
                      className="flex-1"
                    >
                      {isDepositing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Depositing...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="mr-2 h-4 w-4" />
                          Deposit
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Information Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass-card border-primary/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center text-primary text-lg">
                      <Shield className="mr-2 h-5 w-5" />
                      Privacy Protection
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Your deposits are used in batched transactions, ensuring
                      your individual amounts remain private.
                    </p>
                  </CardContent>
                </Card>

                <Card className="glass-card border-success/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center text-success text-lg">
                      <Info className="mr-2 h-5 w-5" />
                      How it Works
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Deposited USDC is used to execute DCA strategies. You can
                      withdraw your WETH gains anytime.
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Important Notice */}
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Important:</strong> Deposits are used for DCA
                  operations. You can withdraw your WETH gains, but the USDC
                  itself is converted to WETH through the DCA process.
                </AlertDescription>
              </Alert>
            </div>
          </motion.div>
        </div>
      </Section>
    </div>
  );
};

export default FundPage;
