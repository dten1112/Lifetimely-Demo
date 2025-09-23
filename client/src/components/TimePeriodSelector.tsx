import { Button } from "@/components/ui/button";
import { Calendar, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { DateRange } from "react-day-picker";

interface TimePeriodSelectorProps {
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  startDate: string;
  endDate: string;
  compareStartDate?: string;
  compareEndDate?: string;
  onCustomDateRange?: (startDate: Date, endDate: Date) => void;
  onComparisonDateRange?: (startDate: Date, endDate: Date) => void;
  onClearComparison?: () => void;
}

export default function TimePeriodSelector({ 
  selectedPeriod, 
  onPeriodChange, 
  startDate, 
  endDate,
  compareStartDate,
  compareEndDate,
  onCustomDateRange,
  onComparisonDateRange,
  onClearComparison
}: TimePeriodSelectorProps) {
  const periods = ["Day", "Week", "Month"];
  
  // Define available data range - data starts from 2025-01-01 and goes to current date
  const dataStartDate = new Date(2025, 0, 1); // January 1, 2025
  const dataEndDate = new Date(); // Current date
  
  const [dateRangeOpen, setDateRangeOpen] = useState(false);
  const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>();
  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");
  
  // Comparison date picker state
  const [compareDateRangeOpen, setCompareDateRangeOpen] = useState(false);
  const [compareCustomDateRange, setCompareCustomDateRange] = useState<DateRange | undefined>();
  const [compareStartDateInput, setCompareStartDateInput] = useState("");
  const [compareEndDateInput, setCompareEndDateInput] = useState("");

  // Sync main calendar selection to input fields
  useEffect(() => {
    if (customDateRange?.from && customDateRange?.to) {
      setStartDateInput(customDateRange.from.toISOString().split('T')[0]);
      setEndDateInput(customDateRange.to.toISOString().split('T')[0]);
    }
  }, [customDateRange]);

  // Sync main input fields to calendar selection
  useEffect(() => {
    if (startDateInput && endDateInput) {
      const startDate = new Date(startDateInput + 'T12:00:00');
      const endDate = new Date(endDateInput + 'T12:00:00');
      if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime()) && startDate <= endDate) {
        setCustomDateRange({ from: startDate, to: endDate });
      }
    }
  }, [startDateInput, endDateInput]);

  // Sync comparison calendar selection to input fields
  useEffect(() => {
    if (compareCustomDateRange?.from && compareCustomDateRange?.to) {
      setCompareStartDateInput(compareCustomDateRange.from.toISOString().split('T')[0]);
      setCompareEndDateInput(compareCustomDateRange.to.toISOString().split('T')[0]);
    }
  }, [compareCustomDateRange]);

  // Sync comparison input fields to calendar selection
  useEffect(() => {
    if (compareStartDateInput && compareEndDateInput) {
      const startDate = new Date(compareStartDateInput + 'T12:00:00');
      const endDate = new Date(compareEndDateInput + 'T12:00:00');
      if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime()) && startDate <= endDate) {
        setCompareCustomDateRange({ from: startDate, to: endDate });
      }
    }
  }, [compareStartDateInput, compareEndDateInput]);

  const handleApplyCustomRange = () => {
    if (customDateRange?.from && customDateRange?.to && onCustomDateRange) {
      onCustomDateRange(customDateRange.from, customDateRange.to);
      setDateRangeOpen(false);
      setCustomDateRange(undefined);
      setStartDateInput("");
      setEndDateInput("");
    }
  };

  const handleApplyTypedRange = () => {
    if (startDateInput && endDateInput && onCustomDateRange) {
      // Parse dates in local timezone to avoid timezone offset issues
      const [startYear, startMonth, startDay] = startDateInput.split('-').map(Number);
      const [endYear, endMonth, endDay] = endDateInput.split('-').map(Number);
      
      const startDate = new Date(startYear, startMonth - 1, startDay); // Month is 0-indexed
      const endDate = new Date(endYear, endMonth - 1, endDay);
      
      if (startDate <= endDate) {
        onCustomDateRange(startDate, endDate);
        setDateRangeOpen(false);
        setCustomDateRange(undefined);
        setStartDateInput("");
        setEndDateInput("");
      }
    }
  };

  // Comparison date range handlers
  const handleApplyComparisonRange = () => {
    if (compareCustomDateRange?.from && compareCustomDateRange?.to && onComparisonDateRange) {
      onComparisonDateRange(compareCustomDateRange.from, compareCustomDateRange.to);
      setCompareDateRangeOpen(false);
      setCompareCustomDateRange(undefined);
      setCompareStartDateInput("");
      setCompareEndDateInput("");
    }
  };

  const handleApplyComparisonTypedRange = () => {
    if (compareStartDateInput && compareEndDateInput && onComparisonDateRange) {
      // Parse dates in local timezone to avoid timezone offset issues
      const [startYear, startMonth, startDay] = compareStartDateInput.split('-').map(Number);
      const [endYear, endMonth, endDay] = compareEndDateInput.split('-').map(Number);
      
      const startDate = new Date(startYear, startMonth - 1, startDay); // Month is 0-indexed
      const endDate = new Date(endYear, endMonth - 1, endDay);
      
      if (startDate <= endDate) {
        onComparisonDateRange(startDate, endDate);
        setCompareDateRangeOpen(false);
        setCompareCustomDateRange(undefined);
        setCompareStartDateInput("");
        setCompareEndDateInput("");
      }
    }
  };

  const handleClearComparison = () => {
    if (onClearComparison) {
      onClearComparison();
    }
    setCompareDateRangeOpen(false);
    setCompareCustomDateRange(undefined);
    setCompareStartDateInput("");
    setCompareEndDateInput("");
  };
  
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
            <PopoverContent className="w-auto p-0" align="start">
              <div className="flex">
                {/* Calendar Section */}
                <div className="p-4">
                  <h4 className="font-medium mb-3">Select Date Range</h4>
                  <CalendarComponent
                    mode="range"
                    selected={customDateRange}
                    onSelect={setCustomDateRange}
                    numberOfMonths={2}
                    className="border-0"
                    disabled={(date) => 
                      date < dataStartDate || date > dataEndDate
                    }
                    fromDate={dataStartDate}
                    toDate={dataEndDate}
                  />
                  <div className="flex gap-2 mt-4">
                    <Button 
                      size="sm"
                      onClick={handleApplyCustomRange}
                      disabled={!customDateRange?.from || !customDateRange?.to}
                    >
                      Apply
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => {
                        setDateRangeOpen(false);
                        setCustomDateRange(undefined);
                        setStartDateInput("");
                        setEndDateInput("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
                
                {/* Direct Input Section */}
                <div className="border-l p-4 w-64">
                  <h4 className="font-medium mb-3">Or Enter Dates</h4>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="start-date" className="text-sm">Start Date</Label>
                      <Input
                        id="start-date"
                        type="date"
                        value={startDateInput}
                        onChange={(e) => setStartDateInput(e.target.value)}
                        className="mt-1"
                        data-testid="input-start-date"
                        min="2025-01-01"
                        max={dataEndDate.toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <Label htmlFor="end-date" className="text-sm">End Date</Label>
                      <Input
                        id="end-date"
                        type="date"
                        value={endDateInput}
                        onChange={(e) => setEndDateInput(e.target.value)}
                        className="mt-1"
                        data-testid="input-end-date"
                        min="2025-01-01"
                        max={dataEndDate.toISOString().split('T')[0]}
                      />
                    </div>
                    <Button 
                      size="sm"
                      onClick={handleApplyTypedRange}
                      disabled={!startDateInput || !endDateInput}
                      className="w-full"
                    >
                      Apply Dates
                    </Button>
                  </div>
                </div>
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
        <Popover open={compareDateRangeOpen} onOpenChange={setCompareDateRangeOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              data-testid="button-compare-range"
            >
              <Calendar className="w-4 h-4" />
              <span className="text-sm" data-testid="text-compare-range">
                {compareStartDate && compareEndDate ? 
                  `${compareStartDate} - ${compareEndDate}` : 
                  'Select period'
                }
              </span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <div className="flex">
              {/* Calendar Section */}
              <div className="p-4">
                <h4 className="font-medium mb-3">Select Comparison Period</h4>
                <CalendarComponent
                  mode="range"
                  selected={compareCustomDateRange}
                  onSelect={setCompareCustomDateRange}
                  numberOfMonths={2}
                  className="border-0"
                  disabled={(date) => 
                    date < dataStartDate || date > dataEndDate
                  }
                  fromDate={dataStartDate}
                  toDate={dataEndDate}
                />
                <div className="flex gap-2 mt-4">
                  <Button 
                    size="sm"
                    onClick={handleApplyComparisonRange}
                    disabled={!compareCustomDateRange?.from || !compareCustomDateRange?.to}
                  >
                    Apply
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => {
                      setCompareDateRangeOpen(false);
                      setCompareCustomDateRange(undefined);
                      setCompareStartDateInput("");
                      setCompareEndDateInput("");
                    }}
                  >
                    Cancel
                  </Button>
                  {(compareStartDate && compareEndDate) && (
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      onClick={handleClearComparison}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
              
              {/* Direct Input Section */}
              <div className="border-l p-4 w-64">
                <h4 className="font-medium mb-3">Or Enter Dates</h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="compare-start-date" className="text-sm">Start Date</Label>
                    <Input
                      id="compare-start-date"
                      type="date"
                      value={compareStartDateInput}
                      onChange={(e) => setCompareStartDateInput(e.target.value)}
                      className="mt-1"
                      data-testid="input-compare-start-date"
                      min="2025-01-01"
                      max={dataEndDate.toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="compare-end-date" className="text-sm">End Date</Label>
                    <Input
                      id="compare-end-date"
                      type="date"
                      value={compareEndDateInput}
                      onChange={(e) => setCompareEndDateInput(e.target.value)}
                      className="mt-1"
                      data-testid="input-compare-end-date"
                      min="2025-01-01"
                      max={dataEndDate.toISOString().split('T')[0]}
                    />
                  </div>
                  <Button 
                    size="sm"
                    onClick={handleApplyComparisonTypedRange}
                    disabled={!compareStartDateInput || !compareEndDateInput}
                    className="w-full"
                  >
                    Apply Dates
                  </Button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}