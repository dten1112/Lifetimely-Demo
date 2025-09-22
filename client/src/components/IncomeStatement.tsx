import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronDown, ChevronRight } from "lucide-react";
import { BusinessMetrics } from "@shared/schema";

interface IncomeStatementProps {
  data?: BusinessMetrics[];
  loading?: boolean;
}

export default function IncomeStatement({ data, loading = false }: IncomeStatementProps) {
  const [isMarketingExpanded, setIsMarketingExpanded] = useState(false);
  
  const formatCurrency = (amount: number) => `$${amount.toLocaleString()}`;
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Income Statement</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-muted/20 rounded animate-pulse" />
            ))}
          </div>
        ) : data && data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-3 px-4 font-medium text-sm text-muted-foreground w-48"></th>
                  {data?.map((row, index) => {
                    // Handle BigQuery date format which comes as {value: "2025-09-22"} or direct string
                    const dateValue = (row.date as any)?.value || row.date;
                    const formattedDate = typeof dateValue === 'string' ? 
                      new Date(dateValue + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 
                      'Invalid Date';
                    
                    return (
                      <th key={index} className="py-3 px-4 font-medium text-sm text-right min-w-24">
                        {formattedDate}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {/* Total Sales Row */}
                <tr className="border-b hover-elevate">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium" data-testid="text-total-sales">Total Sales</span>
                  </td>
                  {data?.map((row, index) => (
                    <td key={index} className="py-3 px-4 text-right font-medium">
                      {formatCurrency(row.totalSales)}
                    </td>
                  ))}
                </tr>
                
                {/* COGS Row */}
                <tr className="border-b hover-elevate">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium" data-testid="text-cogs">COGS</span>
                  </td>
                  {data?.map((row, index) => (
                    <td key={index} className="py-3 px-4 text-right font-medium">
                      {formatCurrency(row.cogs)}
                    </td>
                  ))}
                </tr>
                
                {/* Marketing Row - Expandable */}
                <tr className="border-b hover-elevate cursor-pointer" onClick={() => setIsMarketingExpanded(!isMarketingExpanded)}>
                  <td className="py-3 px-4 flex items-center gap-2">
                    {isMarketingExpanded ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                    <span className="font-medium" data-testid="text-marketing">Marketing</span>
                  </td>
                  {data?.map((row, index) => (
                    <td key={index} className="py-3 px-4 text-right font-medium">
                      {formatCurrency(row.marketingCosts)}
                    </td>
                  ))}
                </tr>
                
                {/* Marketing Breakdown - Conditionally shown */}
                {isMarketingExpanded && (
                  <>
                    <tr className="border-b hover-elevate bg-muted/30">
                      <td className="py-2 px-4 pl-10 text-sm text-muted-foreground" data-testid="text-google-ads">
                        Google Ads
                      </td>
                      {data?.map((row, index) => (
                        <td key={index} className="py-2 px-4 text-right text-sm">
                          {formatCurrency(row.googleAds || 0)}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b hover-elevate bg-muted/30">
                      <td className="py-2 px-4 pl-10 text-sm text-muted-foreground" data-testid="text-facebook-ads">
                        Facebook Ads
                      </td>
                      {data?.map((row, index) => (
                        <td key={index} className="py-2 px-4 text-right text-sm">
                          {formatCurrency(row.facebookAds || 0)}
                        </td>
                      ))}
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-32 border-2 border-dashed border-muted rounded-lg flex items-center justify-center">
            <span className="text-muted-foreground">No statement data available</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}