
// imports
import { createContext } from "react";

// import interfaces
import type { AuthStatus, iAuthUser } from '@interfeces/frontend/AuthUser.interface';


// context interface
interface iAuthUserContext {
   status: AuthStatus;
   authUser: iAuthUser;
}


// context creation
export const AuthUserContext = createContext<iAuthUserContext>({
   status: 'loading',
   authUser: { id: '', name: '', number_of_residents: 0, residence_name: '' }
});