import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BarChart3, TrendingUp, Eye } from "lucide-react";
import { BusinessMetrics } from "@shared/schema";

interface TooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-popover border border-popover-border rounded-lg p-3 shadow-lg">
        <p className="font-semibold mb-2">{label}</p>
        <div className="space-y-1 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-1 rounded-full"></div>
              Total Sales
            </span>
            <span className="font-medium">${data.totalSales?.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
              Marketing Costs
            </span>
            <span className="font-medium">${data.marketingCosts?.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-3 rounded-full"></div>
              COGS
            </span>
            <span className="font-medium">${data.cogs?.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-4 rounded-full"></div>
              Net Profit
            </span>
            <span className="font-medium">${data.netProfit?.toLocaleString()}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

interface IncomeChartProps {
  data?: BusinessMetrics[];
  loading?: boolean;
}

export default function IncomeChart({ data, loading = false }: IncomeChartProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-1 rounded-full"></div>
              <span className="text-sm">Total Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
              <span className="text-sm">Marketing Costs</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-3 rounded-full"></div>
              <span className="text-sm">Cost of Goods Sold</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-4 rounded-full"></div>
              <span className="text-sm">Net Profit</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              data-testid="button-show-comparison"
              className="gap-2"
            >
              <Eye className="w-4 h-4" />
              Show comparison
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              data-testid="button-bar-chart"
            >
              <BarChart3 className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              data-testid="button-line-chart"
            >
              <TrendingUp className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          {loading ? (
            <div className="h-full bg-muted/20 rounded-lg animate-pulse flex items-center justify-center">
              <span className="text-muted-foreground">Loading chart data...</span>
            </div>
          ) : data && data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  tickFormatter={(value) => `$${value.toLocaleString()}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="totalSales" 
                  fill="hsl(var(--chart-1))" 
                  name="Total Sales"
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="marketingCosts" 
                  fill="hsl(var(--chart-2))" 
                  name="Marketing"
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="cogs" 
                  fill="hsl(var(--chart-3))" 
                  name="COGS"
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="netProfit" 
                  fill="hsl(var(--chart-4))" 
                  name="Net Profit"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full border-2 border-dashed border-muted rounded-lg flex items-center justify-center">
              <span className="text-muted-foreground">No chart data available</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}