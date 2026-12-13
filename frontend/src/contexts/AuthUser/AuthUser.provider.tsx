
// imports
import { useEffect, useState, type ReactNode } from 'react';

// import interfaces
import type { AuthStatus, iAuthUser } from '@interfeces/frontend/AuthUser.interface';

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
            const response = await userService.getUser();

            if (response.success && response.data) {
               setStatus('authenticated');
               setAuthUser(response.data);
            }
         }
         catch {
            setStatus('unauthenticated');
         }
      } 
      getUser();
   }, []);


   return (
      <AuthUserContext.Provider value={{ status, setStatus, authUser, setAuthUser }}>
         { children }
      </AuthUserContext.Provider>
   )
}