/**
 * Withdraw Page for Privacy-Preserving DCA Bot
 * Allows users to withdraw their WETH gains from the vault
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Wallet,
  Shield,
  AlertCircle,
  Loader2,
  Info,
  Eye,
  EyeOff,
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
import { useEncWethBalance } from "@/lib/hooks/useVault";
import { userDecryptEncBalance } from "@/lib/zama/decrypt";
import { formatWETH } from "@/constants/formatting";
import { ADDRESSES } from "@/constants/addresses";

const WithdrawPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [account, setAccount] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [showPrivateBalance, setShowPrivateBalance] = useState(false);
  const [decryptedBalance, setDecryptedBalance] = useState<bigint | null>(null);

  const {
    encryptedHandle,
    decryptBalance,
    isLoading: encBalanceLoading,
  } = useEncWethBalance(account || undefined);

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

  const handleDecryptBalance = async () => {
    if (!encryptedHandle) return;

    setShowPrivateBalance(true);
    try {
      const result = await decryptBalance();
      if (result.success && result.value) {
        setDecryptedBalance(result.value);
      }
    } catch (error) {
      console.error("Decryption failed:", error);
    }
  };

  const validateWithdrawal = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!amount || parseFloat(amount) <= 0) {
      errors.push("Amount must be greater than 0");
    }

    if (!decryptedBalance) {
      errors.push("Please decrypt your balance first");
    } else {
      const withdrawalAmount = parseFloat(amount) || 0;
      const balanceWeth = Number(decryptedBalance) / 1e18;

      if (withdrawalAmount > balanceWeth) {
        errors.push(
          `Insufficient WETH balance. You have ${balanceWeth.toFixed(4)} WETH`
        );
      }
    }

    if (parseFloat(amount) < 0.001) {
      errors.push("Minimum withdrawal is 0.001 WETH");
    }

    if (parseFloat(amount) > 1000) {
      errors.push("Maximum withdrawal is 1,000 WETH");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  const handleWithdraw = async () => {
    if (!account) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to withdraw WETH.",
        variant: "destructive",
      });
      return;
    }

    const validation = validateWithdrawal();
    if (!validation.isValid) {
      toast({
        title: "Invalid withdrawal",
        description: validation.errors.join(", "),
        variant: "destructive",
      });
      return;
    }

    setIsWithdrawing(true);

    try {
      const signer = await getSigner();
      const vaultContract = new (await import("ethers")).Contract(
        ADDRESSES.VAULT,
        ["function withdrawWETH(uint256 amountWeth) external"],
        signer
      );

      const amountWei = BigInt(Math.floor(parseFloat(amount) * 1e18));

      const tx = await vaultContract.withdrawWETH(amountWei);
      await tx.wait();

      toast({
        title: "Withdrawal successful!",
        description: `${amount} WETH has been withdrawn to your wallet.`,
        variant: "default",
      });

      // Clear amount and refresh balance
      setAmount("");
      setDecryptedBalance(null);
      setShowPrivateBalance(false);
    } catch (error) {
      console.error("Withdrawal failed:", error);
      toast({
        title: "Withdrawal failed",
        description:
          error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsWithdrawing(false);
    }
  };

  const getWithdrawalPercentage = () => {
    if (!decryptedBalance || !amount) return 0;
    const balanceWeth = Number(decryptedBalance) / 1e18;
    const withdrawalAmount = parseFloat(amount) || 0;
    return (withdrawalAmount / balanceWeth) * 100;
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
              <h1 className="text-4xl font-bold mb-4">Withdraw WETH</h1>
              <p className="text-muted-foreground">
                Withdraw your WETH gains from the privacy-preserving DCA vault
              </p>
            </div>

            <div className="space-y-6">
              {/* Balance Information */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Wallet className="mr-2 h-5 w-5 text-primary" />
                    Your Private Balance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-6 bg-muted/50 rounded-lg">
                    {showPrivateBalance ? (
                      decryptedBalance ? (
                        <div className="text-3xl font-bold text-success">
                          {formatWETH(decryptedBalance, { maxDecimals: 4 })}{" "}
                          WETH
                        </div>
                      ) : (
                        <div className="text-lg text-muted-foreground">
                          Decrypting...
                        </div>
                      )
                    ) : (
                      <div className="space-y-4">
                        <div className="privacy-blur text-3xl font-bold">
                          1.2345 WETH
                        </div>
                        <Button
                          onClick={handleDecryptBalance}
                          disabled={!encryptedHandle || encBalanceLoading}
                          variant="outline"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Decrypt Balance
                        </Button>
                      </div>
                    )}
                    <div className="text-sm text-muted-foreground mt-2">
                      Encrypted WETH balance from DCA operations
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Withdrawal Form */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2 h-5 w-5 text-success" />
                    Withdraw WETH
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount to withdraw (WETH)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.1"
                      value={amount}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      min="0.001"
                      max="1000"
                      step="0.001"
                      disabled={!showPrivateBalance || !decryptedBalance}
                    />
                    <p className="text-sm text-muted-foreground">
                      Available:{" "}
                      {decryptedBalance
                        ? formatWETH(decryptedBalance, { maxDecimals: 4 })
                        : "Decrypt first"}{" "}
                      WETH
                    </p>
                  </div>

                  {/* Progress bar for withdrawal percentage */}
                  {amount && decryptedBalance && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Withdrawal percentage</span>
                        <span>{getWithdrawalPercentage().toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-success h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(
                              getWithdrawalPercentage(),
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Quick amount buttons */}
                  {decryptedBalance && (
                    <div className="grid grid-cols-4 gap-2">
                      {[0.1, 0.5, 1, 5].map((quickAmount) => {
                        const balanceWeth = Number(decryptedBalance) / 1e18;
                        return (
                          <Button
                            key={quickAmount}
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleAmountChange(quickAmount.toString())
                            }
                            disabled={balanceWeth < quickAmount}
                          >
                            {quickAmount} WETH
                          </Button>
                        );
                      })}
                    </div>
                  )}

                  {/* Withdraw Button */}
                  <Button
                    onClick={handleWithdraw}
                    disabled={
                      isWithdrawing ||
                      !account ||
                      !amount ||
                      !showPrivateBalance ||
                      !decryptedBalance
                    }
                    className="w-full h-12 text-lg"
                  >
                    {isWithdrawing ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Withdrawing...
                      </>
                    ) : (
                      <>
                        <TrendingUp className="mr-2 h-5 w-5" />
                        Withdraw WETH
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Information Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass-card border-primary/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center text-primary text-lg">
                      <Shield className="mr-2 h-5 w-5" />
                      Privacy Note
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Withdrawal amounts are public on-chain. Only your DCA
                      strategy remains private.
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
                      Your WETH is stored as encrypted values. Decrypt to see
                      your actual balance before withdrawing.
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Important Notice */}
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Important:</strong> Withdrawals are public
                  transactions. Your DCA strategy and individual purchase
                  amounts remain private, but the withdrawal amount will be
                  visible on-chain.
                </AlertDescription>
              </Alert>
            </div>
          </motion.div>
        </div>
      </Section>
    </div>
  );
};

export default WithdrawPage;
