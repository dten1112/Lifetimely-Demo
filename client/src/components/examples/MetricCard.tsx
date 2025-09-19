import MetricCard from '../MetricCard'

export default function MetricCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-background">
      <MetricCard 
        title="Total Sales"
        value="$166,539"
        change="+23.5%"
        changeType="increase"
      />
      <MetricCard 
        title="Marketing Costs"
        value="$12,786"
        change="-8%"
        changeType="decrease"
      />
      <MetricCard 
        title="Cost of Goods Sold"
        value="$36,109"
        change="+4.7%"
        changeType="increase"
      />
      <MetricCard 
        title="Net Profit"
        value="$84,989"
        change="+16.4%"
        changeType="increase"
      />
    </div>
  );
}