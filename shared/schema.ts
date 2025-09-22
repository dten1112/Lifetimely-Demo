import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Business Metrics Schema for BigQuery data
export const businessMetricsSchema = z.object({
  date: z.string(),
  totalSales: z.number(),
  marketingCosts: z.number(),
  cogs: z.number(), // Cost of Goods Sold
  netProfit: z.number(),
  googleAds: z.number().optional(),
  facebookAds: z.number().optional(),
  // Additional metrics that might be in your BigQuery table
  grossProfit: z.number().optional(),
  operatingExpenses: z.number().optional(),
  revenue: z.number().optional(),
});

export const metricsResponseSchema = z.object({
  current: businessMetricsSchema,
  previous: businessMetricsSchema.optional(),
  historical: z.array(businessMetricsSchema),
  period: z.enum(['daily', 'weekly', 'monthly']),
  lastUpdated: z.string(),
});

export type BusinessMetrics = z.infer<typeof businessMetricsSchema>;
export type MetricsResponse = z.infer<typeof metricsResponseSchema>;

// Calculated metrics with percentage changes
export const metricCardSchema = z.object({
  title: z.string(),
  value: z.string(),
  change: z.string(),
  changeType: z.enum(['increase', 'decrease']),
  rawValue: z.number(),
  previousValue: z.number().optional(),
});

export type MetricCard = z.infer<typeof metricCardSchema>;

// API Response schemas
export const dashboardDataSchema = z.object({
  metrics: z.object({
    totalSales: metricCardSchema,
    marketingCosts: metricCardSchema,
    cogs: metricCardSchema,
    netProfit: metricCardSchema,
  }),
  chartData: z.array(businessMetricsSchema),
  period: z.enum(['daily', 'weekly', 'monthly']),
  lastUpdated: z.string(),
});

export type DashboardData = z.infer<typeof dashboardDataSchema>;