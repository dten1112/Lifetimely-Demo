import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock } from "lucide-react";

interface PasswordScreenProps {
  onAuthenticated: () => void;
}

export default function PasswordScreen({ onAuthenticated }: PasswordScreenProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  // TODO: remove mock functionality - replace with real authentication
  const DASHBOARD_PASSWORD = "BizMetrics2025!*";
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === DASHBOARD_PASSWORD) {
      onAuthenticated();
    } else {
      setError("Invalid password. Please try again.");
      setPassword("");
    }
  };
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted/20" />
      <Card className="w-full max-w-md relative">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-semibold">Business Metrics Dashboard</CardTitle>
            <CardDescription className="text-muted-foreground mt-2">
              Enter your password to access real-time business analytics
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                data-testid="input-password"
                type="password"
                placeholder="Enter dashboard password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-center text-lg font-mono"
              />
              {error && (
                <p className="text-sm text-destructive text-center" data-testid="text-error">
                  {error}
                </p>
              )}
            </div>
            <Button 
              data-testid="button-login"
              type="submit" 
              className="w-full" 
              size="lg"
            >
              Access Dashboard
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Password: BizMetrics2025!*
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}