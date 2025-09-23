import { DashboardData, BusinessMetrics } from "@shared/schema";

const API_BASE = "";

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  details?: string;
}

// Test BigQuery connection
export async function testConnection(): Promise<ApiResponse<{ connected: boolean }>> {
  try {
    const response = await fetch(`${API_BASE}/api/test-connection`);
    const data = await response.json();
    
    if (!response.ok) {
      return { error: data.error || "Connection test failed", details: data.details };
    }
    
    return { data };
  } catch (error) {
    return { 
      error: "Network error during connection test",
      details: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

// Get dashboard data for a specific period
export async function getDashboardData(period: 'daily' | 'weekly' | 'monthly'): Promise<ApiResponse<DashboardData>> {
  try {
    const response = await fetch(`${API_BASE}/api/dashboard/${period}`);
    const data = await response.json();
    
    if (!response.ok) {
      return { error: data.error || "Failed to fetch dashboard data", details: data.details };
    }
    
    return { data };
  } catch (error) {
    return { 
      error: "Network error while fetching dashboard data",
      details: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

// Get raw metrics for a specific period
export async function getMetrics(period: 'daily' | 'weekly' | 'monthly'): Promise<ApiResponse<BusinessMetrics[]>> {
  try {
    const response = await fetch(`${API_BASE}/api/metrics/${period}`);
    const data = await response.json();
    
    if (!response.ok) {
      return { error: data.error || "Failed to fetch metrics", details: data.details };
    }
    
    return { data };
  } catch (error) {
    return { 
      error: "Network error while fetching metrics",
      details: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

// Get available date range for a specific period
export async function getDateRange(period: 'daily' | 'weekly' | 'monthly'): Promise<ApiResponse<{minDate: string, maxDate: string}>> {
  try {
    const response = await fetch(`${API_BASE}/api/date-range?period=${period}`);
    const data = await response.json();
    
    if (!response.ok) {
      return { error: data.error || "Failed to fetch date range", details: data.details };
    }
    
    return { data };
  } catch (error) {
    return { 
      error: "Network error while fetching date range",
      details: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

// Get table schema for debugging
export async function getTableSchema(period: 'daily' | 'weekly' | 'monthly'): Promise<ApiResponse<any>> {
  try {
    const response = await fetch(`${API_BASE}/api/schema/${period}`);
    const data = await response.json();
    
    if (!response.ok) {
      return { error: data.error || "Failed to fetch schema", details: data.details };
    }
    
    return { data };
  } catch (error) {
    return { 
      error: "Network error while fetching schema",
      details: error instanceof Error ? error.message : "Unknown error"
    };
  }
}