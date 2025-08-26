import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Import actual pages
import IntentPage from "./pages/IntentPage";
import FundPage from "./pages/FundPage";
import WithdrawPage from "./pages/WithdrawPage";

// Placeholder page for documentation
const DocsPage = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <h1 className="text-3xl">Documentation - Coming Soon</h1>
  </div>
);

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/intent" element={<IntentPage />} />
          <Route path="/fund" element={<FundPage />} />
          <Route path="/withdraw" element={<WithdrawPage />} />
          <Route path="/docs" element={<DocsPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
