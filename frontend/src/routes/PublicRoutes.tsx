
// imports
import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// import context
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';

// import components
import Loading from '@components/Loading';


const PublicRoutes = () => {
   // context
   const { status } = useContext(AuthUserContext);

   if (status === 'loading') return <Loading />;
   if (status === 'authenticated') return <Navigate to="/" replace />;

   // render next page/component
   return <Outlet />;
};

export default PublicRoutes;