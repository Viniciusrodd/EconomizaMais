
interface MonthlyConsumptionSummaryDTO {
   average_consume: number;
   highest_consume_month: string | null;
   variation_last_month: number;
}

export interface iMonthlyResume {
   goPrev: any;
   goNext: any;
   currentIndex: number;
   getSummary: () => MonthlyConsumptionSummaryDTO;
   visualPercent: () => number;
}