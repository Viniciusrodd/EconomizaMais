
// imports
import { useState, useEffect } from 'react';

// import interfaces
import type { MonthlyConsumptionResponseDTO } from '@DTOs/monthlyConsumption.dtos';
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';


const useMonthConsumption = (id: string) => {
   // hook states
   const [ monthConsumption, setMonthConsumption ] = useState<MonthlyConsumptionResponseDTO>({
      id: "", year: 0, month: 0, energy_kwh: 0, water_m3: 0,
      gas_m3: 0, created_at: new Date(), updated_at: new Date(),
   });
   const [ monthConsAdvice, setMonthConsAdvice ] = useState<iModal>({
      title: "", msg: "", btt1: false, btt2: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });


   // clear modal
   const clear_modal = () => {
      setMonthConsAdvice({
         title: "", msg: "", btt1: false, btt2: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });
   };


   // get month consumption
   useEffect(() => {
      const fetchMonthCons = async () => {
         try {
            const response: iApiResponse<MonthlyConsumptionResponseDTO> = await monthlyConsumptionService.getMonthConsByIdService(id);
            if(!response.success || !response.data) throw new Error(response.errorMessage);

            // set month cons
            setMonthConsumption(response.data);
         }
         catch (error) {
            console.error('❌ Error at check monthly consumption: ', error);

            setMonthConsAdvice({
               title: 'Espere ❕', 
               msg: `${ error }`, 
               btt1: false, btt2: 'Tentar novamente', 
               display: true,
               onClose: clear_modal,
               modalEvent: () => {}
            });
         }
      };
      fetchMonthCons();
   }, [id]);


   return { monthConsumption, monthConsAdvice }
};

export default useMonthConsumption;