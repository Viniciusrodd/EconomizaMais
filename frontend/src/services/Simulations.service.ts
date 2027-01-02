
// imports
import axios from "axios";

// import DTOs
import type { 
   CreateSimulationDTO,
   SimulationResponseDTO
} from '@DTOs/Simulations.dtos';

// import interfaces
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import routes
import { simulationsRoutes } from "@routes/Routes";



// simulations service - frontend
class SimulationsService {

   // create simulations
   public async createSimulationService(
      data: CreateSimulationDTO
   ): Promise<iApiResponse<SimulationResponseDTO>> {
      try{
         const res = await axios.post(simulationsRoutes, data);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // get simulations
   public async getSimulationService(): Promise<iApiResponse<SimulationResponseDTO[]>> {
      try{
         const res = await axios.get(simulationsRoutes);
         return res.data;
      }
      catch(error){
         if(axios.isAxiosError(error)){
            throw error.response?.data?.data || error.response?.data?.message;
         }
         throw error;
      }
   };


   // delete simulations
   public async deleteSimulationService(
      id: string
   ): Promise<iApiResponse<void>> {
      try{
         const res = await axios.delete(`${simulationsRoutes}/${id}`);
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
export const simulationsService: SimulationsService = new SimulationsService();