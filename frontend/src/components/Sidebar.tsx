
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

         <button 
            type='button'
            onClick={ () => navigate('/consumosMensais') }
            className={ location.pathname === '/consumosMensais' ? `${styles.sidebar_button} ${styles.active}` : styles.sidebar_button }
         >
            <span className="material-symbols-outlined">calendar_month</span>
            Meses de consumo
         </button>

         <hr className={ styles.sidebar_hr } />

         <button 
            type='button'
            className={ styles.sidebar_button }
         >
            <span className="material-symbols-outlined">bolt</span>
            Eletricidade
         </button>

         <button 
            type='button'
            className={ styles.sidebar_button }
         >
            <span className="material-symbols-outlined">water_drop</span>
            Água
         </button>

         <button 
            type='button'
            className={ styles.sidebar_button }
         >
            <span className="material-symbols-outlined">propane_tank</span>
            Gás
         </button>

         <hr className={ styles.sidebar_hr } />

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
      </div>
   );
};

export default Sidebar;