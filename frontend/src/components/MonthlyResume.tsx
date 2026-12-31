
// imports
import type React from 'react';

// import styles
import styles from '@styles/components/MonthlyResume.module.css';

// import components
import DonutChart from '@components/DonutChart';

// import interfaces
import type { iMonthlyResume } from '@interfeces/frontend/MonthlyResume.interface';


const MonthlyResume: React.FC<iMonthlyResume> = ({ 
   goPrev, goNext, currentIndex, getSummary, visualPercent 
}) => {
   return (
      <div className={ styles.data_container } data-testid="display">
         <div className={ styles.data_navigate }>
            <button onClick={ goPrev } data-testid="prev_btt">
               <span className="material-symbols-outlined tooltip tooltip_btt" data-tooltip="Anterior">
                  arrow_circle_left
               </span>
            </button>
            
            <h1 data-testid="monthly_resume_title">
               Resumos dos meses de consumo de { 
                  currentIndex == 0 ? 'energia' : currentIndex == 1 ? 'água' : currentIndex == 2 ? 'gás' : '' 
               }
            </h1>
            
            <button onClick={ goNext } data-testid="next_btt">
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
                     <span className={`material-symbols-outlined ${styles.avarege}`}>equalizer</span>
                     <p data-testid="average_consume">
                        Média de consumo: { getSummary()?.average_consume } { currentIndex == 0 ? 'Kwh' : 'm3' }
                     </p>
                  </div>
                  <div>
                     { 
                     getSummary().variation_last_month <= 0 
                        ? <span className={`material-symbols-outlined ${styles.saved_variation}`} data-testid="satisfied">sentiment_very_satisfied</span>
                        : <span className={`material-symbols-outlined ${styles.wasted_variation}`} data-testid="dissatisfied">sentiment_dissatisfied</span>
                     }
                     <p data-testid="variation_last_month">
                        Variação do mês passado: { getSummary()?.variation_last_month } { currentIndex == 0 ? 'Kwh' : 'm3' }
                     </p>
                  </div>
                  <div>
                     <span className={`material-symbols-outlined ${styles.highest}`}>exclamation</span>
                     <p data-testid="highest_consume_month">
                        Mês de consumo mais alto: { getSummary()?.highest_consume_month }
                     </p>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default MonthlyResume;