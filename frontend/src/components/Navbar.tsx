
// imports
import { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/components/Navbar.module.css';

// import images
import handshake_img from '@images/utils/handshake.png';
import logo_img from '@images/logo/logo_economizaMais.jpg';

// import context
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';
import { LoadingContext } from '@contexts/Loading/Loading.context';



// navbar
const Navbar = () => {
   // variables
   const location = useLocation();
   const navigate = useNavigate();
   
   // contexts
   const { authUser } = useContext(AuthUserContext);
   const { loading } = useContext(LoadingContext);


   // redirect
   const redirect = (path: string) => {
      if (loading) return;
      
      navigate(path);
   };


   //// jsx


   return (
      <div className={ styles.nav_container }>
         <div className={ styles.logo } data-testid="logo">
            <img src={ logo_img } alt="logo" />
         </div>
         
         <button 
            className={ location.pathname === '/usuario' ? `${styles.nav_account} ${styles.selected}` : styles.nav_account }
            onClick={ () => redirect('/usuario') }   
         >
            <img src={ handshake_img } alt="user_img" />

            <h2>
               { authUser.name.length > 30 ? `Olá, ${ authUser.name.slice(0, 30) }...` : `Olá, ${ authUser.name }` }
            </h2>            
         </button>
      </div>
   );
};

export default Navbar;