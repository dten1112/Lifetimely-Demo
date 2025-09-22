import { Button } from "@/components/ui/button";
import { Calendar, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useState } from "react";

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
  const [dateRangeOpen, setDateRangeOpen] = useState(false);
  
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-6 border-b">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Time period</span>
          <Popover open={dateRangeOpen} onOpenChange={setDateRangeOpen}>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="flex items-center gap-2 bg-muted hover:bg-muted/80 border-0 rounded-lg p-2 text-sm font-medium"
                data-testid="button-date-range"
              >
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span data-testid="text-date-range">
                  {startDate} - {endDate}
                </span>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="p-4">
                <h4 className="font-medium mb-3">Custom Date Range</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Custom date range selection is not yet implemented. Use the timeframe buttons (Day, Week, Month) to switch between preset periods.
                </p>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setDateRangeOpen(false)}
                  className="w-full"
                >
                  Close
                </Button>
              </div>
            </PopoverContent>
          </Popover>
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