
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
            className={ location.pathname === '/' ? styles.active : "" }
         >
            <span className="material-symbols-outlined">space_dashboard</span>
            Dashboard
         </button>

         <hr />

         <button>
            <span className="material-symbols-outlined">bolt</span>
            Eletricidade
         </button>

         <button>
            <span className="material-symbols-outlined">water_drop</span>
            Água
         </button>

         <button>
            <span className="material-symbols-outlined">propane_tank</span>
            Gás
         </button>

         <hr />

         <button
            type='button' 
            onClick={ () => navigate('/simulacoes') }
            className={ location.pathname === '/simulacoes' ? styles.active : "" }
         >
            <span className="material-symbols-outlined">savings</span>
            Simulações
         </button>
         
         <button
            type='button' 
            onClick={ () => navigate('/insights') }
            className={ location.pathname === '/insights' ? styles.active : "" }
         >
            <span className="material-symbols-outlined">globe</span>
            Sustentabilidade
         </button>

         { /*
         <ul className={ styles.list }>
            <Link to='/tarifas'>
               {
                  location.pathname === '/tarifas' ? (
                     <li className={ styles.li_selected }>Tarifas</li>
                  ) : (
                     <li>Tarifas</li>
                  )
               }
            </Link>
            <Link to='/consumosMensais'>
               {
                  location.pathname === '/consumosMensais' ? (
                     <li className={ styles.li_selected }>Meses de consumo</li>
                  ) : (
                     <li>Meses de consumo</li>
                  )
               }
            </Link>
            <Link to='/simulacoes'>
               {
                  location.pathname === '/simulacoes' ? (
                     <li className={ styles.li_selected }>Conferir simulações</li>
                  ) : (
                     <li>Conferir simulações</li>
                  )
               }
            </Link>
            <Link to='/insights'>
               {
                  location.pathname === '/insights' ? (
                     <li className={ styles.li_selected }>Conferir insights</li>
                  ) : (
                     <li>Conferir insights</li>
                  )
               }
            </Link>
            <Link to='/historico'>
               {
                  location.pathname === '/historico' ? (
                     <li className={ styles.li_selected }>Histórico</li>
                  ) : (
                     <li>Histórico</li>
                  )
               }
            </Link>
         </ul>
         */ }
      </div>
   );
};

export default Sidebar;