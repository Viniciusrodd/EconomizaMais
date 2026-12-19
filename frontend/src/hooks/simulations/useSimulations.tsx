
// imports
import { useState, useEffect } from 'react';

// import interfaces
import type { SimulationResponseDTO, targetType } from '@DTOs/Simulations.dtos';
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import services
import { simulationsService } from '@services/Simulations.service';


const useSimulations = () => {
   // hook states
   const [ simulationAdvice, setSimulationAdvice ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const [ targetTypeButton ] = useState<targetType>('all');
   const simulationEmpty: SimulationResponseDTO = {
      id: '', target_type: targetTypeButton, reduction_percent: 0, monthly_saving: 0, 
      annual_saving: 0, environmental_impact: 0, feedback: '', created_at: new Date()
   }
   const [ simulationsList, setSimulationsList ] = useState<SimulationResponseDTO[]>([simulationEmpty]);


   // close modal
   const closeModal = () => {
      setSimulationAdvice({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });
   };


   // check simulations - get
   useEffect(() => {
      const getSimulations = async () => {
         try{
            const response: iApiResponse<SimulationResponseDTO[]> = await simulationsService.getSimulationService();
            if (!response.success || !response.data) throw new Error(response.errorMessage);
            if (response.data.length == 0) return;

            setSimulationsList(response.data);
         }
         catch(error){
            console.error('❌ Error at check simulations: ', error);

            setSimulationAdvice({
               title: 'Espere ❕', 
               msg: `${error}`, 
               bttClose: 'Tentar novamente', bttEvent: false, 
               display: true,
               onClose: closeModal
            });
         }
      };
      getSimulations();
   }, []);
   
   
   return { simulationsList, simulationAdvice };
};

export default useSimulations;