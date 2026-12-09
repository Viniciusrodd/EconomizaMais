
// import styles
import styles from '@styles/components/MonthlyResume.module.css';

// import components
import DonutChart from '@components/DonutChart';

// import interfaces
import type { iMonthlyResume } from '@interfeces/frontend/MonthlyResume.interface';

// import hooks
import type React from 'react';


const MonthlyResume: React.FC<iMonthlyResume> = ({ 
   goPrev, goNext, currentIndex, getSummary, visualPercent 
}) => {
   return (
      <div className={ styles.data_container }>
         <div className={ styles.data_navigate }>
            <button onClick={ goPrev }>
               <span className="material-symbols-outlined tooltip tooltip_btt" data-tooltip="Anterior">
                  arrow_circle_left
               </span>
            </button>
            
            <h1>
               Resumos dos meses de consumo de { 
                  currentIndex == 0 ? 'energia' : currentIndex == 1 ? 'água' : currentIndex == 2 ? 'gás' : '' 
               }
            </h1>
            
            <button onClick={ goNext }>
               <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Próximo">
                  arrow_circle_right
               </span>
            </button>
         </div>

         <div className={ styles.data }>
            <div className={ styles.chart_wrapper }>
               <DonutChart 
                  percent={ 0 }
                  summary={{ 
                     average: getSummary()?.average_consume, 
                     visualPercent: visualPercent() 
                  }}
               />

               <div className={ styles.legend }>
                  <div>
                     <span className={`material-symbols-outlined ${styles.avarege}`}>trending_up</span>
                     <p>Média de consumo: { getSummary()?.average_consume } { currentIndex == 0 ? 'Kwh' : 'm3' }</p>
                  </div>
                  <div>
                     { 
                     getSummary().variation_last_month < 0 
                        ? <span className={`material-symbols-outlined ${styles.saved_variation}`}>sentiment_very_satisfied</span>
                        : <span className={`material-symbols-outlined ${styles.wasted_variation}`}>sentiment_dissatisfied</span>
                     }
                     <p>Variação do mês passado: { getSummary()?.variation_last_month } { currentIndex == 0 ? 'Kwh' : 'm3' }</p>
                  </div>
                  <div>
                     <span className={`material-symbols-outlined ${styles.highest}`}>exclamation</span>
                     <p>Mês de consumo mais alto: { getSummary()?.highest_consume_month }</p>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default MonthlyResume;