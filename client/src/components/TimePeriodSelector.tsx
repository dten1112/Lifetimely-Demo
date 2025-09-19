import { Button } from "@/components/ui/button";
import { Calendar, ChevronDown } from "lucide-react";

interface TimePeriodSelectorProps {
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  startDate: string;
  endDate: string;
  compareStartDate?: string;
  compareEndDate?: string;
}

export default function TimePeriodSelector({ 
  selectedPeriod, 
  onPeriodChange, 
  startDate, 
  endDate,
  compareStartDate,
  compareEndDate 
}: TimePeriodSelectorProps) {
  const periods = ["Day", "Week", "Month", "Quarter", "Year"];
  
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-6 border-b">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Time period</span>
          <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium" data-testid="text-date-range">
              {startDate} - {endDate}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">Timeframe</span>
          <div className="flex bg-muted rounded-lg p-1">
            {periods.map((period) => (
              <Button
                key={period}
                data-testid={`button-period-${period.toLowerCase()}`}
                variant={selectedPeriod === period ? "default" : "ghost"}
                size="sm"
                onClick={() => onPeriodChange(period)}
                className="text-xs px-3 py-1"
              >
                {period}
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted-foreground">Compare to</span>
        <Button variant="outline" size="sm" className="gap-2">
          <Calendar className="w-4 h-4" />
          <span className="text-sm" data-testid="text-compare-range">
            {compareStartDate && compareEndDate ? 
              `${compareStartDate} - ${compareEndDate}` : 
              'Select period'
            }
          </span>
          <ChevronDown className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}