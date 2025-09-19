import { useState } from 'react';
import TimePeriodSelector from '../TimePeriodSelector'

export default function TimePeriodSelectorExample() {
  const [selectedPeriod, setSelectedPeriod] = useState("Week");
  
  return (
    <div className="bg-background">
      <TimePeriodSelector 
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
        startDate="04/01/2024"
        endDate="05/31/2024"
        compareStartDate="02/01/2024"
        compareEndDate="03/29/2024"
      />
    </div>
  );
}