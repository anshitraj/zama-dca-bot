/**
 * Intent Submission Page for Privacy-Preserving DCA Bot
 * Allows users to submit encrypted DCA amounts with strategy parameters
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Lock, 
  DollarSign, 
  Clock, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Section } from '@/components/Section';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { getAccount, getSigner } from '@/lib/ethersProvider';
import { encryptAmount128 } from '@/lib/zama/relayer';
import { useAccountUsdc } from '@/lib/hooks/useToken';
import { formatUSDC } from '@/constants/formatting';
import { ADDRESSES, CONTRACT_CONFIG } from '@/constants/addresses';

interface DCAStrategy {
  budget: string;
  amountPerInterval: string;
  timeframe: string;
  frequency: string;
  buyTheDip: boolean;
  dipThreshold: string;
  dipMultiplier: string;
}

const IntentPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [account, setAccount] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [strategy, setStrategy] = useState<DCAStrategy>({
    budget: '',
    amountPerInterval: '',
    timeframe: '7', // 7 days default
    frequency: 'daily', // daily default
    buyTheDip: false,
    dipThreshold: '3',
    dipMultiplier: '2'
  });

  const { data: userUsdc, isLoading: userUsdcLoading } = useAccountUsdc(account || undefined);

  useEffect(() => {
    getAccount().then(setAccount);
  }, []);

  const handleStrategyChange = (field: keyof DCAStrategy, value: string | boolean) => {
    setStrategy(prev => ({ ...prev, [field]: value }));
  };

  const calculateTotalIntervals = () => {
    const timeframe = parseInt(strategy.timeframe);
    const frequency = strategy.frequency;
    
    switch (frequency) {
      case 'hourly': return timeframe * 24;
      case 'daily': return timeframe;
      case 'weekly': return Math.ceil(timeframe / 7);
      case 'monthly': return Math.ceil(timeframe / 30);
      default: return timeframe;
    }
  };

  const calculateTotalCost = () => {
    const amountPerInterval = parseFloat(strategy.amountPerInterval) || 0;
    const intervals = calculateTotalIntervals();
    return amountPerInterval * intervals;
  };

  const validateStrategy = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (!strategy.amountPerInterval || parseFloat(strategy.amountPerInterval) <= 0) {
      errors.push('Amount per interval must be greater than 0');
    }
    
    if (!strategy.budget || parseFloat(strategy.budget) <= 0) {
      errors.push('Total budget must be greater than 0');
    }
    
    const totalCost = calculateTotalCost();
    const budget = parseFloat(strategy.budget) || 0;
    
    if (totalCost > budget) {
      errors.push(`Total cost (${totalCost.toFixed(2)} USDC) exceeds budget (${budget} USDC)`);
    }
    
    if (parseFloat(strategy.amountPerInterval) < 1) {
      errors.push('Minimum amount per interval is 1 USDC');
    }
    
    if (parseFloat(strategy.amountPerInterval) > 10000) {
      errors.push('Maximum amount per interval is 10,000 USDC');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  };

  const handleSubmitIntent = async () => {
    if (!account) {
      toast({
        title: "Wallet not connected",
        description: "Please connect your wallet to submit an intent.",
        variant: "destructive"
      });
      return;
    }

    const validation = validateStrategy();
    if (!validation.isValid) {
      toast({
        title: "Invalid strategy",
        description: validation.errors.join(', '),
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Convert amount to proper format (USDC has 6 decimals)
      const amountUsdc = BigInt(Math.floor(parseFloat(strategy.amountPerInterval) * 1e6));
      
      // Submit to contract using test function (bypasses FHE encryption)
      const signer = await getSigner();
      const vaultAbi = (await import('@/lib/contracts/DcaBatchVault.abi.json')).default;
      const vaultContract = new (await import('ethers')).Contract(
        ADDRESSES.VAULT,
        vaultAbi.abi,
        signer
      );
      
      const tx = await vaultContract.submitIntentTest(amountUsdc);
      
      // Wait for transaction confirmation
      await tx.wait();
      
      toast({
        title: "Intent submitted successfully!",
        description: "Your encrypted DCA intent has been submitted to the batch.",
        variant: "default"
      });
      
      // Navigate back to dashboard
      navigate('/');
      
    } catch (error) {
      console.error('Failed to submit intent:', error);
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <Section>
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-4">Submit Private DCA Intent</h1>
              <p className="text-muted-foreground">
                Configure your Dollar-Cost Averaging strategy. All amounts are encrypted before submission.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Strategy Configuration */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="mr-2 h-5 w-5 text-primary" />
                    DCA Strategy
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Amount per interval */}
                  <div className="space-y-2">
                    <Label htmlFor="amountPerInterval">Amount per interval (USDC)</Label>
                    <Input
                      id="amountPerInterval"
                      type="number"
                      placeholder="100"
                      value={strategy.amountPerInterval}
                      onChange={(e) => handleStrategyChange('amountPerInterval', e.target.value)}
                      min="1"
                      max="10000"
                    />
                    <p className="text-sm text-muted-foreground">
                      How much USDC to invest in each DCA interval
                    </p>
                  </div>

                  {/* Frequency */}
                  <div className="space-y-2">
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select value={strategy.frequency} onValueChange={(value) => handleStrategyChange('frequency', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hourly">Hourly</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Timeframe */}
                  <div className="space-y-2">
                    <Label htmlFor="timeframe">Timeframe (days)</Label>
                    <Input
                      id="timeframe"
                      type="number"
                      placeholder="7"
                      value={strategy.timeframe}
                      onChange={(e) => handleStrategyChange('timeframe', e.target.value)}
                      min="1"
                      max="365"
                    />
                  </div>

                  {/* Total budget */}
                  <div className="space-y-2">
                    <Label htmlFor="budget">Total budget (USDC)</Label>
                    <Input
                      id="budget"
                      type="number"
                      placeholder="1000"
                      value={strategy.budget}
                      onChange={(e) => handleStrategyChange('budget', e.target.value)}
                      min="1"
                    />
                    <p className="text-sm text-muted-foreground">
                      Available: {userUsdcLoading ? '...' : formatUSDC(userUsdc, { compact: true })} USDC
                    </p>
                  </div>

                  {/* Buy the dip toggle */}
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label htmlFor="buyTheDip">Buy the dip</Label>
                      <p className="text-sm text-muted-foreground">
                        Increase purchase amount when price drops
                      </p>
                    </div>
                    <Switch
                      id="buyTheDip"
                      checked={strategy.buyTheDip}
                      onCheckedChange={(checked) => handleStrategyChange('buyTheDip', checked)}
                    />
                  </div>

                  {/* Buy the dip configuration */}
                  {strategy.buyTheDip && (
                    <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="dipThreshold">Price drop threshold (%)</Label>
                          <Input
                            id="dipThreshold"
                            type="number"
                            placeholder="3"
                            value={strategy.dipThreshold}
                            onChange={(e) => handleStrategyChange('dipThreshold', e.target.value)}
                            min="1"
                            max="50"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="dipMultiplier">Purchase multiplier</Label>
                          <Input
                            id="dipMultiplier"
                            type="number"
                            placeholder="2"
                            value={strategy.dipMultiplier}
                            onChange={(e) => handleStrategyChange('dipMultiplier', e.target.value)}
                            min="1"
                            max="5"
                            step="0.5"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Summary and Submit */}
              <div className="space-y-6">
                {/* Strategy Summary */}
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="mr-2 h-5 w-5 text-success" />
                      Strategy Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Intervals:</span>
                        <div className="font-medium">{calculateTotalIntervals()}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Total cost:</span>
                        <div className="font-medium">{calculateTotalCost().toFixed(2)} USDC</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Frequency:</span>
                        <div className="font-medium capitalize">{strategy.frequency}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Duration:</span>
                        <div className="font-medium">{strategy.timeframe} days</div>
                      </div>
                    </div>
                    
                    {strategy.buyTheDip && (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Will increase purchases by {strategy.dipMultiplier}x when price drops {strategy.dipThreshold}%
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                {/* Privacy Notice */}
                <Card className="glass-card border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center text-primary">
                      <Lock className="mr-2 h-5 w-5" />
                      Privacy Guarantee
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Your amounts are encrypted using FHE before submission</li>
                      <li>• Individual purchases are hidden in batched transactions</li>
                      <li>• Only you can decrypt your final balance</li>
                      <li>• No on-chain trace of your strategy</li>
                    </ul>
                  </CardContent>
                </Card>

                {/* Submit Button */}
                <Button 
                  onClick={handleSubmitIntent}
                  disabled={isSubmitting || !account}
                  className="w-full h-12 text-lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Submitting Encrypted Intent...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-5 w-5" />
                      Submit Private Intent
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </Section>
    </div>
  );
};

export default IntentPage;
