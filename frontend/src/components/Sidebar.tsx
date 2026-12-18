
// import css
import styles from '@styles/components/Sidebar.module.css';

// import hooks
import { useNavigate, useLocation } from 'react-router-dom';



// sidebar
const Sidebar = () => {
   //// variables
   const navigate = useNavigate();
   const location = useLocation();


   //// jsx


   return (
      <div className={ styles.sidebar_container }>
         <button 
            type='button' 
            onClick={ () => navigate('/') }
            className={ location.pathname === '/' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">space_dashboard</span>
            Dashboard
         </button>

         <hr className={ styles.sidebar_hr } />

         <button 
            type='button'
            onClick={ () => navigate('/consumosMensais') }
            className={ 
               location.pathname === '/consumosMensais' || location.pathname === '/consumosMensais/criacao' || location.pathname.includes('/consumosMensais/edicao')
               ? `${styles.sidebar_button} ${styles.active}` 
               : styles.sidebar_button 
            }
         >
            <span className="material-symbols-outlined">calendar_month</span>
            Meses de consumo
         </button>

         <button
            type='button' 
            onClick={ () => navigate('/simulacoes') }
            className={ location.pathname === '/simulacoes' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">savings</span>
            Simulações
         </button>
         
         <button
            type='button' 
            onClick={ () => navigate('/insights') }
            className={ location.pathname === '/insights' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">globe</span>
            Sustentabilidade
         </button>

         <hr className={ styles.sidebar_hr } />

         <button
            type='button' 
            onClick={ () => navigate('/historico') }
            className={ location.pathname === '/historico' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">download</span>
            Histórico
         </button>
      </div>
   );
};

export default Sidebar;