/* eslint-disable react-hooks/exhaustive-deps */

// imports
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// import interfaces
import type { TariffResponseDTO } from '@DTOs/Tariffs.dtos';
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import services
import { tariffService } from '@services/Tariffs.service';


const useTariffs = () => {
   // hook states
   const [ tariffs, setTariffs ] = useState<TariffResponseDTO>({
      id: "", energy_tariff: 0, water_tariff: 0, gas_tariff: 0, 
      created_at: new Date(), updated_at: new Date(),
   });
   const [ tariffsAdvice, setTariffsAdvice ] = useState<iModal>({
      title: "", msg: "", bttEvent: false, bttClose: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });

   // variables
   const navigate = useNavigate();


   // redirect + clear modal
   const redirect = () => {
      setTariffsAdvice({
         title: "", msg: "", bttEvent: false, bttClose: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });

      navigate('/tarifas/criacao');
   };

   
   // get tariffs
   useEffect(() => {
      const fetchTariffs = async () => {
         try {
            const response: iApiResponse<TariffResponseDTO> = await tariffService.getTariffService();
            if(!response.success || !response.data) throw new Error(response.errorMessage);
   
            // set tariffs
            setTariffs(response.data);
         }
         catch (error) {
            console.error('❌ Error at check tariffs: ', error);

            setTariffsAdvice({
               title: 'Espere ❕', 
               msg: `Para começar, registre suas Tarifas de consumo`, 
               bttClose: false, bttEvent: 'Registrar', 
               display: true,
               onClose: () => {},
               modalEvent: redirect
            });
         }
      };
      fetchTariffs();
   }, []);


   return { tariffs, tariffsAdvice };
};

export default useTariffs;