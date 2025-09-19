import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BarChart3, TrendingUp, Eye } from "lucide-react";

// TODO: remove mock functionality - replace with real data from Google Sheets
const mockChartData = [
  { date: "04/01/24", totalSales: 14680, marketing: 2300, cogs: 4667, netProfit: 7713 },
  { date: "04/08/24", totalSales: 15538, marketing: 3866, cogs: 5390, netProfit: 6282 },
  { date: "04/15/24", totalSales: 16109, marketing: 1692, cogs: 5088, netProfit: 9329 },
  { date: "04/22/24", totalSales: 14076, marketing: 2359, cogs: 4826, netProfit: 6891 },
  { date: "04/29/24", totalSales: 11878, marketing: 1440, cogs: 3902, netProfit: 6536 },
  { date: "05/06/24", totalSales: 14622, marketing: 1776, cogs: 3840, netProfit: 9006 },
  { date: "05/13/24", totalSales: 16820, marketing: 2800, cogs: 5109, netProfit: 8911 },
  { date: "05/20/24", totalSales: 19234, marketing: 2100, cogs: 4890, netProfit: 12244 },
  { date: "05/27/24", totalSales: 20145, marketing: 2450, cogs: 5678, netProfit: 12017 }
];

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
            <span className="text-chart-5 text-xs">+8%</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
              Marketing Costs
            </span>
            <span className="font-medium">${data.marketing?.toLocaleString()}</span>
            <span className="text-chart-5 text-xs">+34%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-chart-3 rounded-full"></div>
            <span>COGS</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-chart-4 rounded-full"></div>
            <span>Net Profit</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function IncomeChart() {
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
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
                dataKey="marketing" 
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
        </div>
      </CardContent>
    </Card>
  );
}