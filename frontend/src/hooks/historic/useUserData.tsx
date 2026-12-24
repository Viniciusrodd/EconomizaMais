
// imports
import { useState, useEffect } from 'react';

// import interfaces
import type { UserResponseDTO } from '@DTOs/User.dtos';
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import services
import { userService } from '@services/User.service';


const useUserData = () => {
   // hook states
   const [ user, setUser ] = useState<UserResponseDTO>({
      id: '', name: '', residence_name: '', number_of_residents: 0,
      created_at: new Date(), updated_at: new Date(),
   });
   const [ userAdvice, setUserAdvice ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });


   // close modal
   const closeModal = () => {
      setUserAdvice({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });
   };

   
   // get tariffs
   useEffect(() => {
      const fetchTariffs = async () => {
         try {
            const response: iApiResponse<UserResponseDTO> = await userService.getUser();
            if(!response.success || !response.data) throw new Error(response.errorMessage);
   
            // set user
            setUser(response.data);
         }
         catch (error) {
            console.error('❌ Error at check user: ', error);

            setUserAdvice({
               title: 'Espere ❕', 
               msg: `${error}`, 
               bttClose: 'Tentar novamente', bttEvent: false, 
               display: true,
               onClose: closeModal
            });
         }
      };
      fetchTariffs();
   }, []);


   return { user, userAdvice };
};

export default useUserData;