
// import styles
import styles from '@styles/pages/NotFound.module.css';

// import hooks
import { useNavigate } from 'react-router-dom';


const NotFound = () => {
   // variables
   const navigate = useNavigate();

   // jsx

   return (
      <div className={ styles.container } data-testid="notFound">
         <h1>Oops!</h1>
         <h2>404 - Página não encontrada...</h2>
         <button type='button' onClick={ () => navigate('/') }>
            PÁGINA PRINCIPAL
         </button>

         <p>Economiza+</p>
      </div>
   );
};

export default NotFound;