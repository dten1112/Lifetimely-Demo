import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { bigQueryService } from "./bigquery";
import { BusinessMetrics, MetricCard, DashboardData, businessMetricsSchema } from "@shared/schema";

// Extend session type
declare module 'express-session' {
  interface SessionData {
    authenticated?: boolean;
  }
}

// Authentication middleware
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.authenticated) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/auth/login", (req: Request, res: Response) => {
    const { password } = req.body;
    const correctPassword = process.env.DASHBOARD_PASSWORD || "ROASisdead2025!";
    
    if (password === correctPassword) {
      req.session.authenticated = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "Invalid password" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ error: "Failed to logout" });
      } else {
        res.json({ success: true });
      }
    });
  });

  app.get("/api/auth/status", (req: Request, res: Response) => {
    res.json({ authenticated: !!req.session?.authenticated });
  });

  // Production health check (no auth required)
  app.get("/api/health", async (req, res) => {
    try {
      const health = {
        status: "ok",
        timestamp: new Date().toISOString(),
        environment: {
          deployment: process.env.REPLIT_DEPLOYMENT === '1',
          nodeEnv: process.env.NODE_ENV,
          port: process.env.PORT,
          hasCredentials: {
            googleEmail: !!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            googleKey: !!process.env.GOOGLE_PRIVATE_KEY,
            projectId: !!process.env.GOOGLE_CLOUD_PROJECT_ID,
            datasetId: !!process.env.BIGQUERY_DATASET_ID
          }
        },
        bigquery: {
          connected: false,
          error: null as string | null
        }
      };

      // Test BigQuery connection
      try {
        health.bigquery.connected = await bigQueryService.testConnection();
      } catch (error) {
        health.bigquery.connected = false;
        health.bigquery.error = error instanceof Error ? error.message : 'Unknown error';
      }

      res.json(health);
    } catch (error) {
      res.status(500).json({ 
        status: "error",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
  
  // Test BigQuery connection (protected)
  app.get("/api/test-connection", requireAuth, async (req, res) => {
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


  // Get dashboard data for a specific period (protected)
  app.get("/api/dashboard/:period", requireAuth, async (req, res) => {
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

  // Get raw metrics for a specific period (protected)
  app.get("/api/metrics/:period", requireAuth, async (req, res) => {
    try {
      const period = req.params.period as 'daily' | 'weekly' | 'monthly';
      
      if (!['daily', 'weekly', 'monthly'].includes(period)) {
        return res.status(400).json({ error: "Invalid period" });
      }

      const data = await bigQueryService.getLatestMetrics(period);
      res.json(data);
    } catch (error) {
      console.error(`Error fetching ${req.params.period} metrics:`, error);
      
      // Handle missing table errors gracefully
      if (error instanceof Error && error.message.includes('Table not found')) {
        res.status(404).json({ 
          error: `${req.params.period} data table not found`,
          message: `The ${req.params.period} metrics table is not yet available. Please use daily data instead.`
        });
      } else {
        res.status(500).json({ 
          error: "Failed to fetch metrics",
          details: error instanceof Error ? error.message : 'Unknown error'
        });
      }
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

  // Map BigQuery columns to our metrics using your actual schema
  const totalSales = parseFloat(current.revenue_current) || 0;
  const marketingCosts = parseFloat(current.marketing_spend_current) || 0;
  const cogs = parseFloat(current.cogs_current) || 0;
  const netProfit = parseFloat(current.net_profit) || 0;

  const prevTotalSales = parseFloat(previous?.revenue_current) || 0;
  const prevMarketingCosts = parseFloat(previous?.marketing_spend_current) || 0;
  const prevCogs = parseFloat(previous?.cogs_current) || 0;
  const prevNetProfit = parseFloat(previous?.net_profit) || 0;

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

// Helper function to format data for charts using your BigQuery schema
function formatChartData(data: any[]): BusinessMetrics[] {
  return data.map(row => {
    // Handle BigQuery date format which comes as {value: "2025-09-22"} or direct string
    const rawDate = row.date?.value || row.date;
    
    // Ensure date is parsed as local date to avoid timezone shifts
    let formattedDate: string;
    if (typeof rawDate === 'string') {
      // Parse as local date by adding time component to avoid UTC interpretation
      const localDate = new Date(rawDate + 'T12:00:00');
      formattedDate = localDate.toISOString().split('T')[0];
    } else {
      formattedDate = new Date().toISOString().split('T')[0];
    }
    
    return {
      date: formattedDate,
      totalSales: parseFloat(row.revenue_current) || 0,
      marketingCosts: parseFloat(row.marketing_spend_current) || 0,
      cogs: parseFloat(row.cogs_current) || 0,
      netProfit: parseFloat(row.net_profit) || 0,
      googleAds: parseFloat(row.google_spend) || 0,
      facebookAds: parseFloat(row.meta_spend) || 0
    };
  });
}