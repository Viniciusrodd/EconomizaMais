
// imports
import { useEffect, useState, type ReactNode } from 'react';

// import interfaces
import type { AuthStatus, iAuthUser } from '@interfeces/frontend/AuthUser.interface';

// import DTO's
import type { UserResponseDTO } from '@DTOs/User.dtos';

// import context
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';

// import service
import { userService } from '@services/User.service';

// types
type AuthPropsProvider = {
   children: ReactNode
};


// provider
export const AuthUserProvider = ({ children }: AuthPropsProvider) => {
   // states
   const [ status, setStatus ] = useState<AuthStatus>('loading');
   const [ authUser, setAuthUser ] = useState<iAuthUser>({ id: '', name: '', number_of_residents: 0, residence_name: '' });

   // get user
   useEffect(() => {
      const getUser = async () => {
         try {
            const response: UserResponseDTO = await userService.getUser();

            if (response) {
               setStatus('authenticated');
               setAuthUser(response);
            }
         }
         catch {
            setStatus('unauthenticated');
         }
      } 
      getUser();
   }, []);


   return (
      <AuthUserContext.Provider value={{ status, authUser }}>
         { children }
      </AuthUserContext.Provider>
   )
}