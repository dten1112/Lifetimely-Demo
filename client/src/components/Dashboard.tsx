import { useState, useEffect } from "react";
import MetricCard from "./MetricCard";
import TimePeriodSelector from "./TimePeriodSelector";
import IncomeChart from "./IncomeChart";
import IncomeStatement from "./IncomeStatement";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Download, Settings } from "lucide-react";

// TODO: remove mock functionality - replace with real Google Sheets integration
const mockMetrics = {
  totalSales: { value: "$166,539", change: "+23.5%", changeType: "increase" as const },
  marketingCosts: { value: "$12,786", change: "-8%", changeType: "decrease" as const },
  cogs: { value: "$36,109", change: "+4.7%", changeType: "increase" as const },
  netProfit: { value: "$84,989", change: "+16.4%", changeType: "increase" as const }
};

export default function Dashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState("Week");
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // TODO: remove mock functionality - implement real auto-refresh with Google Sheets
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      setLastUpdated(new Date());
      console.log('Auto-refreshing dashboard data...');
    }, 15 * 60 * 1000); // 15 minutes
    
    return () => clearInterval(refreshInterval);
  }, []);
  
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    // TODO: replace with real API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLastUpdated(new Date());
    setIsRefreshing(false);
    console.log('Manual refresh completed');
  };
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Business Metrics Dashboard</h1>
            <Badge variant="secondary" className="gap-2">
              <div className="w-2 h-2 bg-chart-5 rounded-full animate-pulse"></div>
              <span className="text-xs" data-testid="text-last-updated">
                Updated {formatTime(lastUpdated)}
              </span>
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              data-testid="button-refresh"
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline" size="sm" data-testid="button-export" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button variant="outline" size="sm" data-testid="button-settings">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Time Period Selector */}
        <TimePeriodSelector 
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
          startDate="04/01/2024"
          endDate="05/31/2024"
          compareStartDate="02/01/2024"
          compareEndDate="03/29/2024"
        />
      </div>
      
      {/* Main Content */}
      <div className="p-6 space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Total Sales"
            value={mockMetrics.totalSales.value}
            change={mockMetrics.totalSales.change}
            changeType={mockMetrics.totalSales.changeType}
          />
          <MetricCard 
            title="Marketing Costs"
            value={mockMetrics.marketingCosts.value}
            change={mockMetrics.marketingCosts.change}
            changeType={mockMetrics.marketingCosts.changeType}
          />
          <MetricCard 
            title="Cost of Goods Sold"
            value={mockMetrics.cogs.value}
            change={mockMetrics.cogs.change}
            changeType={mockMetrics.cogs.changeType}
          />
          <MetricCard 
            title="Net Profit"
            value={mockMetrics.netProfit.value}
            change={mockMetrics.netProfit.change}
            changeType={mockMetrics.netProfit.changeType}
          />
        </div>
        
        {/* Chart */}
        <IncomeChart />
        
        {/* Income Statement */}
        <IncomeStatement />
      </div>
    </div>
  );
}