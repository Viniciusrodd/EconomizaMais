
// imports
import { createContext } from "react";

// import interfaces
import type { AuthStatus, iAuthUser } from '@interfeces/frontend/AuthUser.interface';


// context interface
interface iAuthUserContext {
   status: AuthStatus;
   setStatus: (status: AuthStatus) => void;
   authUser: iAuthUser;
   setAuthUser: (authUser: iAuthUser) => void;
}


// context creation
export const AuthUserContext = createContext<iAuthUserContext>({
   status: 'loading',
   setStatus: () => {},
   authUser: { id: '', name: '', number_of_residents: 0, residence_name: '' },
   // eslint-disable-next-line @typescript-eslint/no-unused-vars
   setAuthUser: (authUser: iAuthUser) => {}
});