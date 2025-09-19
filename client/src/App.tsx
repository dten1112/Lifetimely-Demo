import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import PasswordScreen from "@/components/PasswordScreen";
import Dashboard from "@/components/Dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Check localStorage for existing session
  useEffect(() => {
    const authStatus = localStorage.getItem('dashboard-authenticated');
    setIsAuthenticated(authStatus === 'true');
  }, []);
  
  const handleAuthentication = () => {
    setIsAuthenticated(true);
    localStorage.setItem('dashboard-authenticated', 'true');
    console.log('User authenticated successfully');
  };
  
  if (!isAuthenticated) {
    return <PasswordScreen onAuthenticated={handleAuthentication} />;
  }
  
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Enable dark mode by default for business dashboard
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;