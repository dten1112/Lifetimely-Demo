import type { Express } from "express";
import { createServer, type Server } from "http";
import { bigQueryService } from "./bigquery";
import { BusinessMetrics, MetricCard, DashboardData, businessMetricsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Test BigQuery connection
  app.get("/api/test-connection", async (req, res) => {
    try {
      const isConnected = await bigQueryService.testConnection();
      res.json({ connected: isConnected });
    } catch (error) {
      res.status(500).json({ 
        error: "Failed to test BigQuery connection",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get dashboard data for a specific period
  app.get("/api/dashboard/:period", async (req, res) => {
    try {
      const period = req.params.period as 'daily' | 'weekly' | 'monthly';
      
      if (!['daily', 'weekly', 'monthly'].includes(period)) {
        return res.status(400).json({ error: "Invalid period. Must be daily, weekly, or monthly" });
      }

      // Fetch current and previous metrics
      const [currentData, previousData, historicalData] = await Promise.all([
        bigQueryService.getCurrentMetrics(period),
        bigQueryService.getPreviousMetrics(period),
        bigQueryService.getLatestMetrics(period)
      ]);

      if (!currentData) {
        return res.status(404).json({ error: `No ${period} data found` });
      }

      // Calculate metric cards with percentage changes
      const metrics = calculateMetricCards(currentData, previousData);
      
      // Format chart data
      const chartData = formatChartData(historicalData);

      const dashboardData: DashboardData = {
        metrics,
        chartData,
        period,
        lastUpdated: new Date().toISOString()
      };

      res.json(dashboardData);
    } catch (error) {
      console.error(`Error fetching ${req.params.period} dashboard data:`, error);
      res.status(500).json({ 
        error: "Failed to fetch dashboard data",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get raw metrics for a specific period
  app.get("/api/metrics/:period", async (req, res) => {
    try {
      const period = req.params.period as 'daily' | 'weekly' | 'monthly';
      
      if (!['daily', 'weekly', 'monthly'].includes(period)) {
        return res.status(400).json({ error: "Invalid period" });
      }

      const data = await bigQueryService.getLatestMetrics(period);
      res.json(data);
    } catch (error) {
      console.error(`Error fetching ${req.params.period} metrics:`, error);
      res.status(500).json({ 
        error: "Failed to fetch metrics",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get table schema for debugging
  app.get("/api/schema/:period", async (req, res) => {
    try {
      const period = req.params.period as 'daily' | 'weekly' | 'monthly';
      const schema = await bigQueryService.getTableSchema(period);
      res.json(schema);
    } catch (error) {
      res.status(500).json({ 
        error: "Failed to fetch table schema",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to calculate metric cards with percentage changes
function calculateMetricCards(current: any, previous: any): DashboardData['metrics'] {
  const formatCurrency = (value: number) => `$${value.toLocaleString()}`;
  const formatPercentage = (current: number, previous: number) => {
    if (!previous || previous === 0) return "+0%";
    const change = ((current - previous) / previous) * 100;
    const sign = change >= 0 ? "+" : "";
    return `${sign}${change.toFixed(1)}%`;
  };

  const getChangeType = (current: number, previous: number): 'increase' | 'decrease' => {
    return current >= previous ? 'increase' : 'decrease';
  };

  // Map BigQuery columns to our metrics (adjust column names as needed)
  const totalSales = current.total_sales || current.totalSales || 0;
  const marketingCosts = current.marketing_costs || current.marketingCosts || 0;
  const cogs = current.cogs || current.cost_of_goods_sold || 0;
  const netProfit = current.net_profit || current.netProfit || 0;

  const prevTotalSales = previous?.total_sales || previous?.totalSales || 0;
  const prevMarketingCosts = previous?.marketing_costs || previous?.marketingCosts || 0;
  const prevCogs = previous?.cogs || previous?.cost_of_goods_sold || 0;
  const prevNetProfit = previous?.net_profit || previous?.netProfit || 0;

  return {
    totalSales: {
      title: "Total Sales",
      value: formatCurrency(totalSales),
      change: formatPercentage(totalSales, prevTotalSales),
      changeType: getChangeType(totalSales, prevTotalSales),
      rawValue: totalSales,
      previousValue: prevTotalSales
    },
    marketingCosts: {
      title: "Marketing Costs", 
      value: formatCurrency(marketingCosts),
      change: formatPercentage(marketingCosts, prevMarketingCosts),
      changeType: getChangeType(marketingCosts, prevMarketingCosts),
      rawValue: marketingCosts,
      previousValue: prevMarketingCosts
    },
    cogs: {
      title: "Cost of Goods Sold",
      value: formatCurrency(cogs),
      change: formatPercentage(cogs, prevCogs),
      changeType: getChangeType(cogs, prevCogs),
      rawValue: cogs,
      previousValue: prevCogs
    },
    netProfit: {
      title: "Net Profit",
      value: formatCurrency(netProfit), 
      change: formatPercentage(netProfit, prevNetProfit),
      changeType: getChangeType(netProfit, prevNetProfit),
      rawValue: netProfit,
      previousValue: prevNetProfit
    }
  };
}

// Helper function to format data for charts
function formatChartData(data: any[]): BusinessMetrics[] {
  return data.map(row => ({
    date: row.date || row.Date || new Date().toISOString().split('T')[0],
    totalSales: row.total_sales || row.totalSales || 0,
    marketingCosts: row.marketing_costs || row.marketingCosts || 0,
    cogs: row.cogs || row.cost_of_goods_sold || 0,
    netProfit: row.net_profit || row.netProfit || 0,
    googleAds: row.google_ads || row.googleAds,
    facebookAds: row.facebook_ads || row.facebookAds
  }));
}