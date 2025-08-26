/**
 * Header component for Privacy-Preserving DCA Bot
 * Features wallet connection, network status, and navigation
 */

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Wallet, ChevronDown, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { connectWallet, getAccount, isWalletConnected, switchToSepolia } from '@/lib/ethersProvider';
import { formatAddress } from '@/constants/formatting';
import { CHAIN_ID, IS_DEMO } from '@/constants/addresses';

export const Header = () => {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const location = useLocation();

  // Check wallet connection on mount
  useEffect(() => {
    checkConnection();
    
    // Listen for account changes
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    return () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  const checkConnection = async () => {
    try {
      const connected = await isWalletConnected();
      if (connected) {
        const address = await getAccount();
        setAccount(address);
        
        // Check network
        if (typeof window !== 'undefined' && window.ethereum) {
          const chainId = await window.ethereum.request({ method: 'eth_chainId' });
          if (parseInt(chainId, 16) !== CHAIN_ID) {
            setNetworkError('Wrong network - please switch to Sepolia');
          } else {
            setNetworkError(null);
          }
        }
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
    }
  };

  const handleAccountsChanged = (accounts: string[]) => {
    setAccount(accounts[0] || null);
    if (!accounts[0]) {
      setNetworkError(null);
    }
  };

  const handleChainChanged = () => {
    // Reload the page on chain change for simplicity
    window.location.reload();
  };

  const handleConnect = async () => {
    if (IS_DEMO) {
      // Demo mode connection
      setAccount('0x742d35Cc6634C0532925a3b8D563C30dD98162d9');
      setNetworkError(null);
      return;
    }

    setIsConnecting(true);
    try {
      const address = await connectWallet();
      setAccount(address);
      setNetworkError(null);
    } catch (error: any) {
      console.error('Connection failed:', error);
      if (error.message.includes('Chain ID')) {
        setNetworkError('Wrong network - please switch to Sepolia');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSwitchNetwork = async () => {
    try {
      await switchToSepolia();
      setNetworkError(null);
    } catch (error) {
      console.error('Failed to switch network:', error);
    }
  };

  const handleDisconnect = () => {
    setAccount(null);
    setNetworkError(null);
  };

  const navItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/intent', label: 'Submit Intent' },
    { path: '/fund', label: 'Fund Vault' },
    { path: '/withdraw', label: 'Withdraw' },
    { path: '/docs', label: 'How it Works' },
  ];

  return (
    <motion.header 
      className="glass-card border-b border-card-border/50 sticky top-0 z-50"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 rounded-xl bg-gradient-primary glow-primary group-hover:scale-110 transition-transform">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Privacy DCA</h1>
              <p className="text-xs text-muted-foreground">Private. Secure. Simple.</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  location.pathname === item.path
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Wallet connection */}
          <div className="flex items-center space-x-3">
            {/* Network status */}
            {account && (
              <div className="flex items-center space-x-2">
                {networkError ? (
                  <Badge 
                    variant="destructive" 
                    className="cursor-pointer animate-pulse"
                    onClick={handleSwitchNetwork}
                  >
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Wrong Network
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-success/20 text-success border-success/30">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Sepolia
                  </Badge>
                )}
                {IS_DEMO && (
                  <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30">
                    Demo Mode
                  </Badge>
                )}
              </div>
            )}

            {/* Wallet button */}
            {account ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="glass hover:glow-primary">
                    <Wallet className="h-4 w-4 mr-2" />
                    {formatAddress(account)}
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="glass-card">
                  <DropdownMenuItem 
                    onClick={() => navigator.clipboard.writeText(account)}
                    className="cursor-pointer"
                  >
                    Copy Address
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleDisconnect}
                    className="cursor-pointer text-destructive"
                  >
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={handleConnect}
                disabled={isConnecting}
                className="bg-gradient-primary hover:scale-105 transition-transform glow-primary"
              >
                <Wallet className="h-4 w-4 mr-2" />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
};