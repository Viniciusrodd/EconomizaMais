
// imports
import { useState, useEffect } from 'react';

// import interfaces
import type { MonthlyConsumptionResponseDTO, iConsumptionScore } from '@DTOs/monthlyConsumption.dtos';
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';


const useMonthConsumptions = () => {
   // hook states
   const [ monthConsList, setMonthConsList ] = useState<MonthlyConsumptionResponseDTO[]>([{
      id: "", year: 0, month: 0, energy_kwh: 0, water_m3: 0,
      gas_m3: 0, created_at: new Date(), updated_at: new Date(),
   }]);
   const [ consumptionScore, setConsumptionScore ] = useState<iConsumptionScore[]>([]);
   const [ monthConsAdvice, setMonthConsAdvice ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });


   // close modal
   const closeModal = () => {
      setMonthConsAdvice({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });
   };


   // get month consumptions
   useEffect(() => {
      const fetchMonthCons = async () => {
         try {
            const response: iApiResponse<MonthlyConsumptionResponseDTO[]> = await monthlyConsumptionService.getMonthConsService();
            if(!response.success || !response.data) throw new Error(response.errorMessage);

            // sort datas
            const sortedResponse = [...response.data].sort((a, b) => {
               const dateA = new Date(a.year, a.month - 1).getTime();
               const dateB = new Date(b.year, b.month - 1).getTime();
               return dateA - dateB; // (older → latest)
            });
      
            if (response.data.length > 0) {
               // set month cons
               setMonthConsList(sortedResponse);
         
               // set consumption score
               const scores: iConsumptionScore[] = sortedResponse.map(month => ({
                  id: `${month.year}-${month.month}`,
                  year: month.year,
                  month: month.month,
                  consumption:(
                     (month.energy_kwh / 150) +
                     (month.water_m3 / 10) +
                     (month.gas_m3 / 15)
                  ) / 3
               }));
   
               setConsumptionScore(scores);
            }
         }
         catch (error) {
            console.error('❌ Error at check monthly consumptions: ', error);

            setMonthConsAdvice({
               title: 'Espere ❕', 
               msg: `${ error }`, 
               bttClose: 'Tentar novamente', bttEvent: false, 
               display: true,
               onClose: closeModal
            });
         }
      };
      fetchMonthCons();
   }, []);


   return { monthConsList, consumptionScore, monthConsAdvice }
};

export default useMonthConsumptions;