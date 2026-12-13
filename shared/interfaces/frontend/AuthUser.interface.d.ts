
// status
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

// auth user
export interface iAuthUser {
   id: string;
   name: string;
   residence_name: string;
   number_of_residents: number;
}