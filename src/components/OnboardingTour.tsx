/**
 * OnboardingTour Component - First-run guided experience
 * 
 * 5-step walkthrough to introduce users to the privacy DCA system
 * Uses localStorage to persist completion state
 * Highlights key privacy features and user flow
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Shield, DollarSign, Eye, Download, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import LogoMark from './Placeholder/LogoMark';

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  highlight?: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 1,
    title: "Connect Your Wallet",
    description: "Start by connecting your wallet to Sepolia testnet. This gives you access to the privacy-preserving DCA system.",
    icon: <Shield className="w-6 h-6" />,
    highlight: "Privacy-first design"
  },
  {
    id: 2,
    title: "Fund with USDC",
    description: "Deposit USDC into the vault. Your funds are pooled securely with other users for efficient batch swapping.",
    icon: <DollarSign className="w-6 h-6" />,
    highlight: "Secure pooling"
  },
  {
    id: 3,
    title: "Submit Private Intent",
    description: "Your DCA amount is encrypted locally before submission. Only the batch total is ever decrypted—never your individual amount.",
    icon: <Eye className="w-6 h-6" />,
    highlight: "Fully encrypted"
  },
  {
    id: 4,
    title: "View Private Balance",
    description: "Your WETH balance stays encrypted on-chain. Use user-decryption to privately view your holdings—only you can see this.",
    icon: <Eye className="w-6 h-6" />,
    highlight: "Your eyes only"
  },
  {
    id: 5,
    title: "Withdraw Anytime",
    description: "Withdraw your WETH whenever you want. Withdrawals are public amounts, but your remaining balance stays private.",
    icon: <Download className="w-6 h-6" />,
    highlight: "Full control"
  }
];

const STORAGE_KEY = 'privacy-dca-onboarding-completed';

interface OnboardingTourProps {
  onComplete?: () => void;
  forceShow?: boolean;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({ 
  onComplete,
  forceShow = false 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    if (forceShow) {
      setIsVisible(true);
      return;
    }

    // Check if user has completed onboarding
    const hasCompleted = localStorage.getItem(STORAGE_KEY);
    if (!hasCompleted) {
      // Small delay to let the page load
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [forceShow]);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setIsVisible(false);
    onComplete?.();
  };

  const handleSkip = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setIsVisible(false);
    onComplete?.();
  };

  const currentStepData = ONBOARDING_STEPS[currentStep - 1];
  const progress = (currentStep / ONBOARDING_STEPS.length) * 100;

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
          className="w-full max-w-md"
        >
          <Card className="glass-card p-6 relative overflow-hidden">
            {/* Close button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSkip}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>

            {/* Header with logo */}
            <div className="flex items-center space-x-3 mb-6">
              <LogoMark size={24} className="text-primary" />
              <div>
                <h2 className="text-lg font-semibold">Welcome to Privacy DCA</h2>
                <p className="text-sm text-muted-foreground">Let's get you started</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span>Step {currentStep} of {ONBOARDING_STEPS.length}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Step content */}
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="mb-8"
            >
              {/* Step icon and highlight */}
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  {currentStepData.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{currentStepData.title}</h3>
                  {currentStepData.highlight && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-success/10 text-success border border-success/20">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      {currentStepData.highlight}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-muted-foreground leading-relaxed">
                {currentStepData.description}
              </p>
            </motion.div>

            {/* Navigation buttons */}
            <div className="flex justify-between">
              <Button
                variant="ghost"
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </Button>

              <div className="flex space-x-2">
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="text-muted-foreground"
                >
                  Skip tour
                </Button>
                
                <Button
                  onClick={handleNext}
                  className="bg-gradient-primary hover:opacity-90 flex items-center space-x-2"
                >
                  <span>{currentStep === ONBOARDING_STEPS.length ? 'Get Started' : 'Next'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Step indicators */}
            <div className="flex justify-center space-x-2 mt-6">
              {ONBOARDING_STEPS.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentStep(index + 1)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index + 1 === currentStep
                      ? 'bg-primary'
                      : index + 1 < currentStep
                      ? 'bg-success'
                      : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Utility function to reset onboarding (for demo purposes)
export const resetOnboarding = () => {
  localStorage.removeItem(STORAGE_KEY);
};

// Check if onboarding is completed
export const isOnboardingCompleted = () => {
  return !!localStorage.getItem(STORAGE_KEY);
};

export default OnboardingTour;