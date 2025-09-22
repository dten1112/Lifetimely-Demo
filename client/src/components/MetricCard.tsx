import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Info } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon?: React.ReactNode;
}

export default function MetricCard({ title, value, change, changeType, icon }: MetricCardProps) {
  const getIconAndColor = () => {
    switch (changeType) {
      case "positive":
        return {
          icon: <TrendingUp className="w-4 h-4 text-chart-5" />,
          textColor: "text-chart-5"
        };
      case "negative":
        return {
          icon: <TrendingDown className="w-4 h-4 text-destructive" />,
          textColor: "text-destructive"
        };
      case "neutral":
        return {
          icon: <Info className="w-4 h-4 text-muted-foreground" />,
          textColor: "text-muted-foreground"
        };
      default:
        return {
          icon: <Info className="w-4 h-4 text-muted-foreground" />,
          textColor: "text-muted-foreground"
        };
    }
  };

  const { icon: changeIcon, textColor } = getIconAndColor();
  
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
          {changeIcon}
          <span 
            className={`text-sm font-medium ${textColor}`}
            data-testid={`text-change-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {change}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}