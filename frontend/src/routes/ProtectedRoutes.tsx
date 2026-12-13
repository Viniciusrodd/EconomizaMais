
// imports
import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// import context
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';

// import components
import Loading from '@components/Loading';


const ProtectedRoutes = () => { 
   // context
   const { status } = useContext(AuthUserContext);

   if (status === 'loading') return <Loading />;
   if (status === 'unauthenticated') return <Navigate to="/registro" replace />;

   // render next page/component
   return <Outlet />;
}

export default ProtectedRoutes;