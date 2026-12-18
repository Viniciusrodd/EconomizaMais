
// imports
import { useState, useEffect } from 'react';

// import interfaces
import type { MonthlyConsumptionSummaryDTO } from '@DTOs/monthlyConsumption.dtos';
import type { iModal } from '@interfeces/frontend/Modal.interface';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';


const useMonthConsSummary = () => {
   // hook states
   const [ energySummary, setEnergySummary ] = useState<MonthlyConsumptionSummaryDTO>();
   const [ waterSummary, setWaterSummary ] = useState<MonthlyConsumptionSummaryDTO>();
   const [ gasSummary, setGasSummary ] = useState<MonthlyConsumptionSummaryDTO>();
   const [ monthConsSummaryAdvice, setMonthConsSummaryAdvice ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      modalEvent: () => {}, onClose: () => {}
   });


   // clear modal
   const clear_modal = () => {
      setMonthConsSummaryAdvice({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         modalEvent: () => {}, onClose: () => {}
      });
   };


   // get month consumptions summary
   useEffect(() => {
      const fetchMonthConsSummary = async () => {
         try {
            const [ 
               energy_response, 
               water_response, 
               gas_response 
            ] = await Promise.all([
               monthlyConsumptionService.getMonthConsSummaryService('energy_kwh'),
               monthlyConsumptionService.getMonthConsSummaryService('water_m3'),
               monthlyConsumptionService.getMonthConsSummaryService('gas_m3')
            ]);

            if (!energy_response.success || !energy_response.data) throw new Error(energy_response.errorMessage);
            if (!water_response.success || !water_response.data) throw new Error(water_response.errorMessage);
            if (!gas_response.success || !gas_response.data) throw new Error(gas_response.errorMessage);

            setEnergySummary(energy_response.data);
            setWaterSummary(water_response.data);
            setGasSummary(gas_response.data);
         }
         catch (error) {
            console.error('❌ Error at check monthly consumptions summary: ', error);

            setMonthConsSummaryAdvice({
               title: 'Espere ❕', 
               msg: `${ error }`, 
               bttClose: 'Tentar novamente', bttEvent: false, 
               display: true,
               onClose: clear_modal
            });
         }
      };
      fetchMonthConsSummary();
   }, []);

  
   return { energySummary, waterSummary, gasSummary, monthConsSummaryAdvice };
};

export default useMonthConsSummary;