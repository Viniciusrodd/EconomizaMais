
// imports
import { useContext } from 'react';

// import css
import styles from '@styles/components/Sidebar.module.css';

// import hooks
import { useNavigate, useLocation } from 'react-router-dom';

// import context 
import { LoadingContext } from '@contexts/Loading/Loading.context';


// sidebar
const Sidebar = () => {
   //// variables
   const navigate = useNavigate();
   const location = useLocation();
   const { loading } = useContext(LoadingContext);


   // redirect
   const redirect = (path: string) => {
      if (loading) return;
      
      navigate(path);
   };


   //// jsx


   return (
      <div className={ styles.sidebar_container } data-testid="sidebar">
         <button 
            type='button' 
            onClick={ () => redirect('/') }
            className={ location.pathname === '/' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">space_dashboard</span>
            Dashboard
         </button>

         <hr className={ styles.sidebar_hr } />

         <button 
            type='button'
            onClick={ () => redirect('/tarifas') }
            className={ 
               location.pathname === '/tarifas' || location.pathname === '/tarifas/criacao' || location.pathname.includes('/tarifas/edicao')
               ? `${styles.sidebar_button} ${styles.active}` 
               : styles.sidebar_button 
            }
         >
            <span className="material-symbols-outlined">receipt_long</span>
            Tarifas
         </button>

         <button 
            type='button'
            onClick={ () => redirect('/consumosMensais') }
            className={ 
               location.pathname === '/consumosMensais' || location.pathname === '/consumosMensais/criacao' || location.pathname.includes('/consumosMensais/edicao')
               ? `${styles.sidebar_button} ${styles.active}` 
               : styles.sidebar_button 
            }
         >
            <span className="material-symbols-outlined">calendar_month</span>
            Meses de consumo
         </button>

         <hr className={ styles.sidebar_hr } />

         <button
            type='button' 
            onClick={ () => redirect('/simulacoes') }
            className={ location.pathname === '/simulacoes' || location.pathname === '/simulacoes/criacao' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">finance</span>
            Simulações
         </button>
         
         <button
            type='button' 
            onClick={ () => redirect('/insights') }
            className={ location.pathname === '/insights' || location.pathname === '/insights/criacao' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">globe</span>
            Sustentabilidade
         </button>

         <hr className={ styles.sidebar_hr } />

         <button
            type='button' 
            onClick={ () => redirect('/historico') }
            className={ location.pathname === '/historico' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">download</span>
            Histórico
         </button>
      </div>
   );
};

export default Sidebar;