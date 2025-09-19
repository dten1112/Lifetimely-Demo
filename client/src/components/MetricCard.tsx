import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Info } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "increase" | "decrease";
  icon?: React.ReactNode;
}

export default function MetricCard({ title, value, change, changeType, icon }: MetricCardProps) {
  const isPositive = changeType === "increase";
  
  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          <div className="flex items-center gap-1">
            {title}
            <Info className="w-3 h-3" />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`text-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {value}
        </div>
        <div className="flex items-center gap-1 mt-1">
          {isPositive ? (
            <TrendingUp className="w-4 h-4 text-chart-5" />
          ) : (
            <TrendingDown className="w-4 h-4 text-destructive" />
          )}
          <span 
            className={`text-sm font-medium ${isPositive ? 'text-chart-5' : 'text-destructive'}`}
            data-testid={`text-change-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {change}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}