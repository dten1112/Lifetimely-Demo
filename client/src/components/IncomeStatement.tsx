import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, BarChart3, Table } from "lucide-react";

// TODO: remove mock functionality - replace with real data from Google Sheets
const mockStatementData = {
  dates: ["04/01/24", "04/08/24", "04/15/24", "04/22/24", "04/29/24", "05/06/24", "05/13/24"],
  totalSales: [14680, 15538, 16109, 14076, 11878, 14622, 16820],
  cogs: [4667, 5390, 5088, 4826, 3902, 3840, 5109],
  marketing: {
    total: [2300, 3866, 1692, 2359, 1440, 1776, 2800],
    googleAds: [1224, 2584, 947, 1354, 560, 788, 1689],
    facebookAds: [480, 500, 230, 440, 300, 360, 430]
  }
};

interface IncomeStatementProps {
  viewMode?: "breakdown" | "tiles";
}

export default function IncomeStatement({ viewMode = "breakdown" }: IncomeStatementProps) {
  const [isMarketingExpanded, setIsMarketingExpanded] = useState(false);
  const [currentViewMode, setCurrentViewMode] = useState(viewMode);
  
  const formatCurrency = (amount: number) => `$${amount.toLocaleString()}`;
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Income Statement</CardTitle>
          <div className="flex items-center gap-2">
            <Button 
              variant={currentViewMode === "breakdown" ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentViewMode("breakdown")}
              data-testid="button-breakdown-view"
              className="gap-2"
            >
              <BarChart3 className="w-4 h-4" />
              Breakdown
            </Button>
            <Button 
              variant={currentViewMode === "tiles" ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentViewMode("tiles")}
              data-testid="button-tiles-view"
              className="gap-2"
            >
              <Table className="w-4 h-4" />
              Tiles
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b text-left">
                <th className="py-3 px-4 font-medium text-sm text-muted-foreground w-48"></th>
                {mockStatementData.dates.map((date) => (
                  <th key={date} className="py-3 px-4 font-medium text-sm text-right min-w-24">
                    {date}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Total Sales Row */}
              <tr className="border-b hover-elevate">
                <td className="py-3 px-4 flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium" data-testid="text-total-sales">Total Sales</span>
                </td>
                {mockStatementData.totalSales.map((amount, index) => (
                  <td key={index} className="py-3 px-4 text-right font-medium">
                    {formatCurrency(amount)}
                  </td>
                ))}
              </tr>
              
              {/* COGS Row */}
              <tr className="border-b hover-elevate">
                <td className="py-3 px-4 flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium" data-testid="text-cogs">COGS</span>
                </td>
                {mockStatementData.cogs.map((amount, index) => (
                  <td key={index} className="py-3 px-4 text-right font-medium">
                    {formatCurrency(amount)}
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
                {mockStatementData.marketing.total.map((amount, index) => (
                  <td key={index} className="py-3 px-4 text-right font-medium">
                    {formatCurrency(amount)}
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
                    {mockStatementData.marketing.googleAds.map((amount, index) => (
                      <td key={index} className="py-2 px-4 text-right text-sm">
                        {formatCurrency(amount)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b hover-elevate bg-muted/30">
                    <td className="py-2 px-4 pl-10 text-sm text-muted-foreground" data-testid="text-facebook-ads">
                      Facebook Ads
                    </td>
                    {mockStatementData.marketing.facebookAds.map((amount, index) => (
                      <td key={index} className="py-2 px-4 text-right text-sm">
                        {formatCurrency(amount)}
                      </td>
                    ))}
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}