/**
 * Dashboard page for Privacy-Preserving DCA Bot
 * Main entry point showing vault status, balances, and quick actions
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Lock, 
  Wallet, 
  TrendingUp, 
  Clock, 
  Users,
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { Header } from '@/components/Header';
import { StatCard } from '@/components/StatCard';
import { Section } from '@/components/Section';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getAccount } from '@/lib/ethersProvider';
import { usePendingCount, useVaultUsdc, useBatchStatus, useEncWethBalance } from '@/lib/hooks/useVault';
import { useAccountUsdc } from '@/lib/hooks/useToken';
import { formatUSDC, formatWETH, formatDuration } from '@/constants/formatting';

const Index = () => {
  const [account, setAccount] = useState<string | null>(null);
  const [showPrivateBalance, setShowPrivateBalance] = useState(false);
  const [decryptedBalance, setDecryptedBalance] = useState<bigint | null>(null);

  // Data hooks
  const { data: pendingCount, isLoading: pendingLoading } = usePendingCount();
  const { data: vaultUsdc, isLoading: vaultLoading } = useVaultUsdc();
  const { data: userUsdc, isLoading: userUsdcLoading } = useAccountUsdc(account || undefined);
  const { 
    encryptedHandle, 
    decryptBalance, 
    isLoading: encBalanceLoading 
  } = useEncWethBalance(account || undefined);
  const batchStatus = useBatchStatus();

  useEffect(() => {
    getAccount().then(setAccount);
  }, []);

  const handleDecryptBalance = async () => {
    if (!encryptedHandle) return;
    
    setShowPrivateBalance(true);
    try {
      const result = await decryptBalance();
      if (result.success && result.value) {
        setDecryptedBalance(result.value);
      }
    } catch (error) {
      console.error('Decryption failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <Section>
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-foreground to-primary/80 bg-clip-text text-transparent">
              DCA in Peace
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Your strategy stays private. We batch multiple users' intents and decrypt only the total—never your individual amount.
            </p>
            {!account && (
              <Button size="lg" className="bg-gradient-primary glow-primary">
                <Wallet className="mr-2 h-5 w-5" />
                Connect Wallet to Start
              </Button>
            )}
          </motion.div>
        </div>

        {/* Stats Grid */}
        {account && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <StatCard
              title="Vault USDC Balance"
              value={vaultLoading ? '...' : formatUSDC(vaultUsdc, { compact: true })}
              subtext="Total available for swapping"
              icon={TrendingUp}
              isLoading={vaultLoading}
              variant="success"
            />
            
            <StatCard
              title="Your USDC Balance"
              value={userUsdcLoading ? '...' : formatUSDC(userUsdc, { compact: true })}
              subtext="Available to fund vault"
              icon={Wallet}
              isLoading={userUsdcLoading}
            />
            
            <StatCard
              title="Pending Intents"
              value={pendingLoading ? '...' : `${batchStatus.pendingCount || 0}/10`}
              subtext={`Next batch in ${formatDuration(batchStatus.ageInSeconds)}`}
              icon={Users}
              isLoading={pendingLoading}
              variant="warning"
            />
            
            <StatCard
              title="Your Private Balance"
              value={
                showPrivateBalance ? (
                  decryptedBalance ? formatWETH(decryptedBalance, { maxDecimals: 4 }) : 'Decrypting...'
                ) : (
                  <div className="flex items-center space-x-2">
                    <div className="privacy-blur">1.2345 WETH</div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleDecryptBalance}
                      disabled={!encryptedHandle}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                )
              }
              subtext="FHE encrypted balance"
              icon={Lock}
              variant="private"
              isLoading={encBalanceLoading}
            />
          </div>
        )}

        {/* Quick Actions */}
        {account && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-card hover:glow-primary transition-all">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="mr-2 h-5 w-5 text-primary" />
                  Submit Private Intent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Encrypt your DCA amount locally, then submit with zero-knowledge proof.
                </p>
                <Link to="/intent">
                  <Button className="w-full">
                    Submit Intent
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="glass-card hover:glow-success transition-all">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Wallet className="mr-2 h-5 w-5 text-success" />
                  Fund Vault
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Deposit USDC to participate in privacy-preserving batch swaps.
                </p>
                <Link to="/fund">
                  <Button variant="outline" className="w-full">
                    Fund Now
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="glass-card hover:shadow-warning transition-all">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5 text-warning" />
                  Withdraw
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Withdraw your WETH gains. Note: withdrawals are public amounts.
                </p>
                <Link to="/withdraw">
                  <Button variant="outline" className="w-full">
                    Withdraw
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}
      </Section>
    </div>
  );
};

export default Index;
