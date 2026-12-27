
// create monthly_consumption DTO
export interface CreateMonthlyConsumptionDTO {
   year: number;
   month: number;
   energy_kwh: number;
   water_m3: number;
   gas_m3: number;
}

// get monthly_consumption DTO
export interface MonthlyConsumptionResponseDTO {
   id: string;
   year: number;
   month: number;
   energy_kwh: number;
   water_m3: number;
   gas_m3: number;
   created_at: Date;
   updated_at: Date;
}

// update monthly_consumption DTO
export interface UpdateMonthlyConsumptionDTO {
   energy_kwh?: number;
   water_m3?: number;
   gas_m3?: number;
}

// get monthly_consumption summary DTO
export interface MonthlyConsumptionSummaryDTO {
   average_consume: number;
   highest_consume_month: string | null;
   variation_last_month: number;
}

// consumption score - max consume p/ month national recommedation: 150kwh, 10m3, 15m3
export interface iConsumptionScore {
   id: string;
   year: number;
   month: number;
   consumption: number;
}