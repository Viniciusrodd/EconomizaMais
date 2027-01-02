
// imports
import axios from "axios";

// import DTOs
import type { 
   AIInsightResponseDTO,
   CreateAIInsightDTO
} from '@DTOs/aiInsights.dtos';

// import interfaces
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import routes
import { 
   aiInsightsRoutes,
   aiInsightsRoutesGet
} from "@routes/Routes";



// ai insights service - frontend
class AIinsightsService {

   // create ai insights
   public async createAiInsightsService(
      data: CreateAIInsightDTO
   ): Promise<iApiResponse<AIInsightResponseDTO>> {
      try{
         const res = await axios.post(aiInsightsRoutes, data);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // get ai insights
   public async getAiInsightsService(): Promise<iApiResponse<AIInsightResponseDTO[]>> {
      try{
         const res = await axios.get(aiInsightsRoutesGet);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // delete ai insights
   public async deleteAiInsightService(
      id: string
   ): Promise<iApiResponse<void>> {
      try{
         const res = await axios.delete(`${aiInsightsRoutes}/${id}`);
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
export const aiInsightsService: AIinsightsService = new AIinsightsService();