
// imports
import axios from "axios";

// import DTOs
import type { 
   CreateMonthlyConsumptionDTO,
   MonthlyConsumptionResponseDTO,
   MonthlyConsumptionSummaryDTO,
   UpdateMonthlyConsumptionDTO
} from '@DTOs/monthlyConsumption.dtos';

// import interfaces
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import routes
import { monthConsRoutes } from "@routes/Routes";


// utils
type Consume = "energy_kwh" | "water_m3" | "gas_m3"



// monthly consumption service - frontend
class MonthlyConsumptionService {

   // create monthly consumption
   public async createMonthConsService(
      data: CreateMonthlyConsumptionDTO
   ): Promise<iApiResponse<MonthlyConsumptionResponseDTO>> {
      try{
         const res = await axios.post(monthConsRoutes, data);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // get monthly consumptions
   public async getMonthConsService(): Promise<iApiResponse<MonthlyConsumptionResponseDTO[]>> {
      try{
         const res = await axios.get('http://localhost:5115/api/monthCons/monthly-consumptions');
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // get monthly consumption by id
   public async getMonthConsByIdService(
      id: string
   ): Promise<iApiResponse<MonthlyConsumptionResponseDTO>> {
      try{
         const res = await axios.get(`${monthConsRoutes}/${id}`);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // update monthly consumption
   public async updateMonthConsService(
      id: string,
      data: UpdateMonthlyConsumptionDTO
   ): Promise<iApiResponse<MonthlyConsumptionResponseDTO>> {
      try{
         const res = await axios.put(`${monthConsRoutes}/${id}`, data);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // delete monthly consumption
   public async deleteMonthConsService(
      id: string,
   ): Promise<iApiResponse<void>> {
      try{
         const res = await axios.delete(`${monthConsRoutes}/${id}`);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // get summary monthly consumption
   public async getMonthConsSummaryService(
      consume: Consume,
   ): Promise<iApiResponse<MonthlyConsumptionSummaryDTO>> {
      try{
         const res = await axios.get(`${monthConsRoutes}/consume`, {
            params: { q: consume }
         });
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };
   
};
export const monthlyConsumptionService: MonthlyConsumptionService = new MonthlyConsumptionService();