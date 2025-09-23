import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import MetricCard from "./MetricCard";
import TimePeriodSelector from "./TimePeriodSelector";
import IncomeChart from "./IncomeChart";
import IncomeStatement from "./IncomeStatement";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RefreshCw, Download, Settings, AlertCircle } from "lucide-react";
import { getDashboardData, testConnection, getDateRange } from "@/lib/api";
import { DashboardData } from "@shared/schema";

export default function Dashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState("Day");
  const [customDateRange, setCustomDateRange] = useState<{start: Date, end: Date} | null>(null);
  const [isCustomRange, setIsCustomRange] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [comparisonDateRange, setComparisonDateRange] = useState<{start: Date, end: Date} | null>(null);
  
  // Centralized date parsing function to avoid timezone issues
  const parseDateLocal = (d?: string | { value?: string }) => {
    if (!d) return new Date(NaN);
    const dateStr = typeof d === 'string' ? d : d.value;
    if (!dateStr) return new Date(NaN);
    return new Date(dateStr + 'T12:00:00');
  };
  
  // Map display period to API period
  const getPeriodKey = (displayPeriod: string): 'daily' | 'weekly' | 'monthly' => {
    const periodMap: Record<string, 'daily' | 'weekly' | 'monthly'> = {
      'Day': 'daily',
      'Week': 'weekly', 
      'Month': 'monthly'
    };
    return periodMap[displayPeriod] || 'daily';
  };

  // Fetch dashboard data with simple 15-minute refresh intervals
  const { 
    data: dashboardData, 
    error: dashboardError, 
    isLoading: isDashboardLoading,
    refetch: refetchDashboard,
    dataUpdatedAt
  } = useQuery({
    queryKey: ['/api/dashboard', selectedPeriod],
    queryFn: () => getDashboardData(getPeriodKey(selectedPeriod)),
    refetchInterval: 15 * 60 * 1000, // Simple 15-minute intervals
    retry: 3,
  });

  // Test connection on mount
  const { 
    data: connectionTest,
    error: connectionError 
  } = useQuery({
    queryKey: ['/api/test-connection'],
    queryFn: testConnection,
    retry: 2,
  });

  // Fetch date constraints for the selected period
  const { 
    data: dateConstraints,
    error: dateConstraintsError 
  } = useQuery({
    queryKey: ['/api/date-range', selectedPeriod],
    queryFn: () => getDateRange(getPeriodKey(selectedPeriod)),
    retry: 2,
  });
  
  const handleManualRefresh = async () => {
    setIsManualRefreshing(true);
    try {
      await refetchDashboard();
      console.log('Manual refresh completed');
    } catch (error) {
      console.error('Manual refresh failed:', error);
    } finally {
      // Add a slight delay to ensure the animation is visible
      setTimeout(() => setIsManualRefreshing(false), 300);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Get the current data being displayed
      const dataToExport = isCustomRange && customDateRange ? 
        getFilteredData() : 
        dashboardData?.data?.chartData?.slice(-30);

      if (!dataToExport || dataToExport.length === 0) {
        console.error('No data available for export');
        return;
      }

      // Generate CSV content
      const headers = ['Date', 'Total Sales', 'Marketing Costs', 'COGS', 'Net Profit'];
      const csvData = [headers.join(',')];
      
      dataToExport.forEach(row => {
        const dateValue = (row.date as any)?.value || row.date;
        const formattedDate = new Date(dateValue + 'T12:00:00').toLocaleDateString('en-US');
        const csvRow = [
          formattedDate,
          row.totalSales || 0,
          row.marketingCosts || 0,
          row.cogs || 0,
          row.netProfit || 0
        ].join(',');
        csvData.push(csvRow);
      });

      // Create and download file
      const csvContent = csvData.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      
      const dateRange = isCustomRange && customDateRange ?
        `${customDateRange.start.toISOString().split('T')[0]}_to_${customDateRange.end.toISOString().split('T')[0]}` :
        `last_30_${selectedPeriod.toLowerCase()}s`;
        
      link.href = url;
      link.download = `business_metrics_${dateRange}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('Export completed successfully');
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      // Add delay to show animation
      setTimeout(() => setIsExporting(false), 500);
    }
  };

  // Helper function to get filtered data
  const getFilteredData = () => {
    if (!dashboardData?.data?.chartData) return [];
    
    let filteredData = [...dashboardData.data.chartData].sort((a, b) => {
      const dateA = parseDateLocal(a.date);
      const dateB = parseDateLocal(b.date);
      if (isNaN(dateA.getTime())) return 1;
      if (isNaN(dateB.getTime())) return -1;
      return dateA.getTime() - dateB.getTime();
    });

    if (isCustomRange && customDateRange) {
      filteredData = filteredData.filter(item => {
        const itemDate = parseDateLocal(item.date);
        if (isNaN(itemDate.getTime())) return false;
        
        const compareDate = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
        const rangeStart = new Date(customDateRange.start.getFullYear(), customDateRange.start.getMonth(), customDateRange.start.getDate());
        const rangeEnd = new Date(customDateRange.end.getFullYear(), customDateRange.end.getMonth(), customDateRange.end.getDate());
        
        return compareDate >= rangeStart && compareDate <= rangeEnd;
      });
    } else {
      filteredData = filteredData.slice(-30);
    }
    
    return filteredData;
  };

  const handlePeriodChange = (period: string) => {
    // Only update the selected period for aggregation
    // Preserve custom date range when switching between Day/Week/Month
    setSelectedPeriod(period);
    // Don't reset custom range - let users keep their selected timeframe
    // when switching between aggregation periods
  };

  const handleCustomDateRange = (startDate: Date, endDate: Date) => {
    setCustomDateRange({start: startDate, end: endDate});
    setIsCustomRange(true);
    // Don't change selectedPeriod - preserve the current aggregation method (Day/Week/Month)
    // The user should be able to have Month aggregation with a custom date range
  };

  const handleComparisonDateRange = (startDate: Date, endDate: Date) => {
    setComparisonDateRange({ start: startDate, end: endDate });
  };

  const handleClearComparison = () => {
    setComparisonDateRange(null);
  };
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true,
      timeZone: 'America/New_York',
      timeZoneName: 'short'
    });
  };

  // Show connection error if BigQuery is not connected
  if (connectionError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Connection Error:</strong> {connectionError.error || 'Failed to connect to BigQuery'}
            {connectionError.details && (
              <div className="mt-2 text-sm text-muted-foreground">{connectionError.details}</div>
            )}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Only show timestamp when we have actual data fetch time
  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt) : null;
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Business Metrics Dashboard</h1>
            <Badge variant="secondary" className="gap-2">
              <div className={`w-2 h-2 rounded-full ${
                isDashboardLoading ? 'bg-yellow-500 animate-pulse' : 
                dashboardError ? 'bg-red-500' : 'bg-chart-5'
              }`}></div>
              <span className="text-xs" data-testid="text-last-updated">
                {isDashboardLoading ? 'Loading...' : 
                 lastUpdated ? `Updated ${formatTime(lastUpdated)}` : 'Loading...'}
              </span>
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant={isManualRefreshing ? "default" : "outline"}
              size="sm"
              onClick={handleManualRefresh}
              disabled={isManualRefreshing || isDashboardLoading}
              data-testid="button-refresh"
              className="gap-2 transition-all duration-200"
            >
              <RefreshCw className={`w-4 h-4 ${isManualRefreshing ? 'animate-spin' : ''} transition-transform duration-200`} />
              {isManualRefreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button 
              variant={isExporting ? "default" : "outline"}
              size="sm" 
              onClick={handleExport}
              disabled={isExporting || isDashboardLoading || !dashboardData?.data?.chartData}
              data-testid="button-export" 
              className="gap-2 transition-all duration-200"
            >
              <Download className={`w-4 h-4 ${isExporting ? 'animate-pulse' : ''} transition-all duration-200`} />
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>
            <Button variant="outline" size="sm" data-testid="button-settings">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Time Period Selector */}
        {(() => {
          // Calculate the actual date range being displayed
          let displayStartDate = 'Loading...';
          let displayEndDate = 'Loading...';

          if (isCustomRange && customDateRange) {
            displayStartDate = customDateRange.start.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
            displayEndDate = customDateRange.end.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
          } else {
            const sortedData = dashboardData?.data?.chartData?.slice()?.sort((a, b) => {
              // Parse dates as local dates to avoid timezone shifts
              const dateA = parseDateLocal(a.date);
              const dateB = parseDateLocal(b.date);
              if (isNaN(dateA.getTime())) return 1;
              if (isNaN(dateB.getTime())) return -1;
              return dateA.getTime() - dateB.getTime();
            });
            
            const last30Days = sortedData?.slice(-30);
            if (last30Days && last30Days.length > 0) {
              displayStartDate = parseDateLocal(last30Days[0].date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
              displayEndDate = parseDateLocal(last30Days[last30Days.length - 1].date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
            }
          }
          
          const compareStartDateFormatted = comparisonDateRange ? 
            comparisonDateRange.start.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : 
            '';
          const compareEndDateFormatted = comparisonDateRange ? 
            comparisonDateRange.end.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : 
            '';

          return (
            <TimePeriodSelector 
              selectedPeriod={selectedPeriod}
              onPeriodChange={handlePeriodChange}
              startDate={displayStartDate}
              endDate={displayEndDate}
              compareStartDate={compareStartDateFormatted}
              compareEndDate={compareEndDateFormatted}
              onCustomDateRange={handleCustomDateRange}
              onComparisonDateRange={handleComparisonDateRange}
              onClearComparison={handleClearComparison}
              dateConstraints={dateConstraints?.data}
            />
          );
        })()}
      </div>
      
      {/* Error Alert */}
      {dashboardError && (
        <div className="p-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Data Error:</strong> {dashboardError.error || 'Failed to fetch dashboard data'}
              {dashboardError.details && (
                <div className="mt-2 text-sm text-muted-foreground">{dashboardError.details}</div>
              )}
            </AlertDescription>
          </Alert>
        </div>
      )}
      
      {/* Main Content */}
      <div className="p-6 space-y-6">
        {/* Metric Cards - with custom date range filtering */}
        {(() => {
          const calculateCustomMetrics = (filteredData: any[] | undefined, comparisonData?: any[] | undefined) => {
            if (!filteredData || filteredData.length === 0) {
              const changeText = isCustomRange ? 
                `No data for selected period (try ${selectedPeriod === 'Month' ? 'Daily view or May 2025+' : 'different dates'})` : 
                "0%";
              return {
                totalSales: { title: "Total Sales", value: "$0", change: changeText, changeType: "neutral" as const },
                marketingCosts: { title: "Marketing Costs", value: "$0", change: changeText, changeType: "neutral" as const },
                cogs: { title: "COGS", value: "$0", change: changeText, changeType: "neutral" as const },
                netProfit: { title: "Net Profit", value: "$0", change: changeText, changeType: "neutral" as const }
              };
            }

            // Calculate totals from filtered data
            const totalSales = filteredData.reduce((sum, item) => sum + (item.totalSales || 0), 0);
            const marketingCosts = filteredData.reduce((sum, item) => sum + (item.marketingCosts || 0), 0);
            const cogs = filteredData.reduce((sum, item) => sum + (item.cogs || 0), 0);
            const netProfit = filteredData.reduce((sum, item) => sum + (item.netProfit || 0), 0);

            const formatValue = (value: number) => `$${value.toLocaleString()}`;
            
            // Calculate comparison metrics if comparison period is provided
            let comparisonMetrics = null;
            if (comparisonData && comparisonData.length > 0) {
              const compTotalSales = comparisonData.reduce((sum, item) => sum + (item.totalSales || 0), 0);
              const compMarketingCosts = comparisonData.reduce((sum, item) => sum + (item.marketingCosts || 0), 0);
              const compCogs = comparisonData.reduce((sum, item) => sum + (item.cogs || 0), 0);
              const compNetProfit = comparisonData.reduce((sum, item) => sum + (item.netProfit || 0), 0);
              
              comparisonMetrics = {
                totalSales: compTotalSales,
                marketingCosts: compMarketingCosts,
                cogs: compCogs,
                netProfit: compNetProfit
              };
            }

            // Function to calculate percentage change and determine change type
            const calculateChange = (current: number, previous?: number, isExpenseMetric: boolean = false) => {
              // If no comparison data available
              if (previous === undefined || previous === 0) {
                return { change: comparisonDateRange ? "N/A" : "Custom Range", changeType: "neutral" as const };
              }
              
              const percentChange = ((current - previous) / previous) * 100;
              const formattedChange = `${percentChange >= 0 ? '+' : ''}${percentChange.toFixed(1)}%`;
              
              let changeType: "positive" | "negative" | "neutral";
              if (percentChange > 0) {
                // For expense metrics (costs), increases are bad (negative), decreases are good (positive)
                changeType = isExpenseMetric ? "negative" : "positive";
              } else if (percentChange < 0) {
                // For expense metrics (costs), decreases are good (positive), increases are bad (negative)
                changeType = isExpenseMetric ? "positive" : "negative";
              } else {
                changeType = "neutral";
              }
              
              return { change: formattedChange, changeType };
            };

            const salesChange = calculateChange(totalSales, comparisonMetrics?.totalSales, false);
            const marketingChange = calculateChange(marketingCosts, comparisonMetrics?.marketingCosts, true);
            const cogsChange = calculateChange(cogs, comparisonMetrics?.cogs, true);
            const profitChange = calculateChange(netProfit, comparisonMetrics?.netProfit, false);
            
            return {
              totalSales: { 
                title: "Total Sales", 
                value: formatValue(totalSales), 
                change: salesChange.change,
                changeType: salesChange.changeType
              },
              marketingCosts: { 
                title: "Marketing Costs", 
                value: formatValue(marketingCosts), 
                change: marketingChange.change,
                changeType: marketingChange.changeType
              },
              cogs: { 
                title: "COGS", 
                value: formatValue(cogs), 
                change: cogsChange.change,
                changeType: cogsChange.changeType
              },
              netProfit: { 
                title: "Net Profit", 
                value: formatValue(netProfit), 
                change: profitChange.change,
                changeType: profitChange.changeType
              }
            };
          };

          // Get filtered data for custom metrics calculation
          let filteredData: any[] | undefined;
          let comparisonFilteredData: any[] | undefined;
          
          if (isCustomRange && customDateRange) {
            const sortedData = dashboardData?.data?.chartData ? 
              [...dashboardData.data.chartData].sort((a, b) => {
                const dateA = parseDateLocal(a.date);
                const dateB = parseDateLocal(b.date);
                if (isNaN(dateA.getTime())) return 1;
                if (isNaN(dateB.getTime())) return -1;
                return dateA.getTime() - dateB.getTime();
              }) : undefined;

            // Filter main period data
            filteredData = sortedData?.filter(item => {
              const itemDate = parseDateLocal(item.date); // Use consistent parsing
              if (isNaN(itemDate.getTime())) return false;
              
              const compareDate = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
              const rangeStart = new Date(customDateRange.start.getFullYear(), customDateRange.start.getMonth(), customDateRange.start.getDate());
              const rangeEnd = new Date(customDateRange.end.getFullYear(), customDateRange.end.getMonth(), customDateRange.end.getDate());
              
              return compareDate >= rangeStart && compareDate <= rangeEnd;
            });

            // Filter comparison period data if comparison date range is set
            if (comparisonDateRange && sortedData) {
              comparisonFilteredData = sortedData.filter(item => {
                const parseDateSafely = (dateStr: string) => {
                  if (!dateStr) return new Date();
                  return new Date(dateStr + 'T12:00:00');
                };
                
                const itemDate = parseDateSafely((item.date as any)?.value ?? item.date);
                if (isNaN(itemDate.getTime())) return false;
                
                const compareDate = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
                const rangeStart = new Date(comparisonDateRange.start.getFullYear(), comparisonDateRange.start.getMonth(), comparisonDateRange.start.getDate());
                const rangeEnd = new Date(comparisonDateRange.end.getFullYear(), comparisonDateRange.end.getMonth(), comparisonDateRange.end.getDate());
                
                return compareDate >= rangeStart && compareDate <= rangeEnd;
              });
            }
          } else {
            // For non-custom ranges, also support comparison if comparison date range is set
            if (comparisonDateRange && dashboardData?.data?.chartData) {
              const parseDateSafely = (dateStr: string) => {
                if (!dateStr) return new Date();
                return new Date(dateStr + 'T12:00:00');
              };
              
              const sortedData = [...dashboardData.data.chartData].sort((a, b) => {
                const dateA = parseDateSafely((a.date as any)?.value ?? a.date);
                const dateB = parseDateSafely((b.date as any)?.value ?? b.date);
                if (isNaN(dateA.getTime())) return 1;
                if (isNaN(dateB.getTime())) return -1;
                return dateA.getTime() - dateB.getTime();
              });

              comparisonFilteredData = sortedData.filter(item => {
                const itemDate = parseDateSafely((item.date as any)?.value ?? item.date);
                if (isNaN(itemDate.getTime())) return false;
                
                const compareDate = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
                const rangeStart = new Date(comparisonDateRange.start.getFullYear(), comparisonDateRange.start.getMonth(), comparisonDateRange.start.getDate());
                const rangeEnd = new Date(comparisonDateRange.end.getFullYear(), comparisonDateRange.end.getMonth(), comparisonDateRange.end.getDate());
                
                return compareDate >= rangeStart && compareDate <= rangeEnd;
              });
            }
          }

          const metricsToShow = (isCustomRange && customDateRange) ? 
            calculateCustomMetrics(filteredData, comparisonFilteredData) : 
            (comparisonDateRange ? 
              calculateCustomMetrics(dashboardData?.data?.chartData?.slice(-30), comparisonFilteredData) :
              dashboardData?.data?.metrics);

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {isDashboardLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-24 bg-card rounded-lg animate-pulse" />
                ))
              ) : metricsToShow ? (
                <>
                  <MetricCard 
                    title={metricsToShow.totalSales.title}
                    value={metricsToShow.totalSales.value}
                    change={metricsToShow.totalSales.change}
                    changeType={metricsToShow.totalSales.changeType}
                  />
                  <MetricCard 
                    title={metricsToShow.marketingCosts.title}
                    value={metricsToShow.marketingCosts.value}
                    change={metricsToShow.marketingCosts.change}
                    changeType={metricsToShow.marketingCosts.changeType}
                  />
                  <MetricCard 
                    title={metricsToShow.cogs.title}
                    value={metricsToShow.cogs.value}
                    change={metricsToShow.cogs.change}
                    changeType={metricsToShow.cogs.changeType}
                  />
                  <MetricCard 
                    title={metricsToShow.netProfit.title}
                    value={metricsToShow.netProfit.value}
                    change={metricsToShow.netProfit.change}
                    changeType={metricsToShow.netProfit.changeType}
                  />
                </>
              ) : null}
            </div>
          );
        })()}
        
        {/* Chart and Income Statement - with custom date range filtering */}
        {(() => {
          // Sort data by date to ensure consistent ascending order (oldest to newest)
          let filteredData = dashboardData?.data?.chartData ? 
            [...dashboardData.data.chartData].sort((a, b) => {
              const parseDateSafely = (dateStr: string) => {
                if (!dateStr) return new Date();
                return new Date(dateStr + 'T12:00:00');
              };
              
              const dateA = parseDateSafely((a.date as any)?.value ?? a.date);
              const dateB = parseDateSafely((b.date as any)?.value ?? b.date);
              
              // Handle invalid dates gracefully
              if (isNaN(dateA.getTime())) return 1;
              if (isNaN(dateB.getTime())) return -1;
              
              return dateA.getTime() - dateB.getTime();
            }) : undefined;

          // Apply custom date range filtering if active
          if (isCustomRange && customDateRange && filteredData) {
            filteredData = filteredData.filter(item => {
              const parseDateSafely = (dateStr: string) => {
                if (!dateStr) return new Date();
                return new Date(dateStr + 'T12:00:00');
              };
              
              const itemDate = parseDateSafely((item.date as any)?.value ?? item.date);
              if (isNaN(itemDate.getTime())) return false;
              
              // Reset times to start of day for accurate comparison
              const compareDate = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
              const rangeStart = new Date(customDateRange.start.getFullYear(), customDateRange.start.getMonth(), customDateRange.start.getDate());
              const rangeEnd = new Date(customDateRange.end.getFullYear(), customDateRange.end.getMonth(), customDateRange.end.getDate());
              
              return compareDate >= rangeStart && compareDate <= rangeEnd;
            });
          } else {
            // Get the most recent 30 days for default view
            filteredData = filteredData?.slice(-30);
          }
          
          return (
            <>
              {/* Chart */}
              <IncomeChart 
                data={filteredData} 
                loading={isDashboardLoading}
              />
              
              {/* Income Statement */}
              <IncomeStatement 
                data={filteredData}
                loading={isDashboardLoading}
              />
            </>
          );
        })()}
      </div>
    </div>
  );
}