
// imports
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/Dashboard.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import MonthlyResume from '@components/MonthlyResume';
import TotalUsage from '@components/TotalUsage';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { MonthlyConsumptionSummaryDTO } from '@DTOs/monthlyConsumption.dtos';

// import hooks
import useTariffs from '@hooks/dashboard/useTariffs';
import useMonthConsumptions from '@hooks/dashboard/useMonthConsumptions';
import useMonthConsSummary from '@hooks/dashboard/useMonthConsSummary';



// homepage
const Dashboard = () => {
   // variables
   const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   const perso_months = [ '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro' ];
   const navigate = useNavigate();


   // hooks
   const { tariffs, tariffsAdvice } = useTariffs();
   const { monthConsList, consumptionScore, monthConsAdvice } = useMonthConsumptions();
   const { energySummary, waterSummary, gasSummary, monthConsSummaryAdvice } = useMonthConsSummary();


   // modal advice
   const modalAdvice: iModal = 
      tariffsAdvice.display ? tariffsAdvice :
      monthConsAdvice.display ? monthConsAdvice :
      monthConsSummaryAdvice.display ? monthConsSummaryAdvice :
      {
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         modalEvent: () => {}, onClose: () => {}
      };


   // prev month cons
   const goPrev = () => {
      setCurrentIndex(prev => Math.max(0, prev - 1));
   };


   // next month cons
   const goNext = () => {
      setCurrentIndex(prev => Math.min(2, prev + 1));
   };


   // get summary
   const getSummary = (): MonthlyConsumptionSummaryDTO => {
      if(currentIndex === 0 && energySummary) return energySummary;
      if(currentIndex === 1 && waterSummary) return waterSummary;
      if(currentIndex === 2 && gasSummary) return gasSummary;
      return { 
         average_consume: 0,
         highest_consume_month: "",
         variation_last_month: 0
      };
   };


   // average - visual percent
   const visualPercent = () => {
      const average = getSummary().average_consume;
   
      if(average === 0) return 0;
      else if(average < 50) return 25;
      else if(average < 150) return 50;
      else if(average < 300) return 75;
      else return 100;
   };


   //// jsx


   return (
      <div className='container' data-testid='dashboard'>
         { /* modal */ }
         { modalAdvice && (
            <Modal 
               title={ modalAdvice.title }
               msg={ modalAdvice.msg }
               bttClose={ modalAdvice.bttClose }
               bttEvent={ modalAdvice.bttEvent }
               display={ modalAdvice.display }
               onClose={ modalAdvice.onClose }
               modalEvent={ modalAdvice.modalEvent }
            />
         )}
     
         {/* navbar */}
         <Navbar />

         <div className='homepage'>
            {/* sidebar */}
            <Sidebar />
            
            <div className={ styles.data_container }>
               <div className={ styles.general_statistics }>
                  <div className={ styles.first_container }>
                     <div className={ styles.monthly_resume }>
                        <MonthlyResume 
                           goPrev={ goPrev }
                           goNext={ goNext }
                           currentIndex={ currentIndex }
                           getSummary={ getSummary }
                           visualPercent={ visualPercent }
                        />
                     </div>

                     <div className={ styles.tariffs }>
                        <div className={ `${styles.tariff} ${styles.energy}` }>
                           <h1>Tarifa de energia</h1>
                           <p>R$ { tariffs.energy_tariff.toFixed(2) } /Kwh</p>
                        </div>

                        <div className={ `${styles.tariff} ${styles.water}` }>
                           <h1>Tarifa de água</h1>
                           <p>R$ { tariffs.water_tariff.toFixed(2) } /m3</p>                           
                        </div>

                        <div className={ `${styles.tariff} ${styles.gas}` }>
                           <h1>Tarifa de gás</h1>                           
                           <p>R$ { tariffs.gas_tariff.toFixed(2) } /m3</p>
                        </div>
                     </div>
                  </div>

                  <div className={ styles.second_container }>
                     <div className={ styles.total_usage }>
                        <TotalUsage 
                           energy={ monthConsList.reduce((sum, month) => sum + month.energy_kwh, 0) }
                           water={ monthConsList.reduce((sum, month) => sum + month.water_m3, 0) }
                           gas={ monthConsList.reduce((sum, month) => sum + month.gas_m3, 0) }
                        />
                     </div>

                     <div className={ styles.suggestions }>
                        <div className={ styles.title }>
                           <h1>
                              Sugestões sustentáveis
                           </h1>
                           <span className="material-symbols-outlined">globe</span>
                           <button type='button' data-testid='insights_btt' onClick={ () => navigate('/insights') }>
                              Veja mais
                              <span className="material-symbols-outlined">arrow_forward_ios</span>
                           </button>
                        </div>

                        <p>1. Troque lâmpadas incandescentes por LED: duram mais e gastam menos.</p>
                        <p>2. Feche a torneira ao escovar os dentes: economiza até 12 litros por vez.</p>
                        <p>3. Tampe a panela ao cozinhar: o calor se concentra e o gás rende mais.</p>
                     </div>
                  </div>
               </div>

               <div className={ styles.months_statistics }>
                  <div className={ styles.statistics_header }>
                     <h1>Registros de consumo</h1>
                     <button type='button' data-testid='consumptions_btt' onClick={ () => navigate('/consumosMensais') }>
                        Veja mais
                        <span className="material-symbols-outlined">arrow_forward_ios</span>
                     </button>
                  </div>

                  <div className={ styles.columns_container }>
                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Ano</h1>
                        </div>

                        { monthConsList && monthConsList.map(month => (
                           <p key={ month.id }>{ month.year }</p>
                        )) }
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Mês</h1>
                        </div>
                        <hr />

                        { monthConsList && monthConsList.map(month => (
                           <p key={ month.id }>{ perso_months[month.month] }</p>
                        )) }
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Energia</h1>
                           <span className={`material-symbols-outlined ${ styles.energy }`}>bolt</span>
                        </div>
                        <hr />

                        { monthConsList && monthConsList.map(month => (
                           <p key={ month.id }>{ month.energy_kwh.toFixed(2) } Kwh</p>
                        )) }
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Água</h1>
                           <span className={`material-symbols-outlined ${ styles.water }`}>water_drop</span>
                        </div>
                        <hr />

                        { monthConsList && monthConsList.map(month => (
                           <p key={ month.id }>{ month.water_m3.toFixed(2) } m3</p>
                        )) }
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Gás</h1>
                           <span className={`material-symbols-outlined ${ styles.gas }`}>propane_tank</span>
                        </div>
                        <hr />

                        { monthConsList && monthConsList.map(month => (
                           <p key={ month.id }>{ month.gas_m3.toFixed(2) } m3</p>
                        )) }
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Status</h1>
                        </div>
                        <hr />

                        { /* max consume p/ month national recommedation: 150kwh, 10m3, 15m3 */ }
                        { consumptionScore && consumptionScore.map(c => (
                           c.consumption > 1 ? (
                              <div className={ styles.score_container } key={c.id}>
                                 <span className={`material-symbols-outlined ${styles.bad_consumption}`}>
                                    sentiment_dissatisfied
                                 </span>
                                 <p>alto</p>
                              </div>
                           ) : (
                              <div className={ styles.score_container } key={c.id}>
                                 <span className={`material-symbols-outlined ${styles.good_consumption}`}>
                                    sentiment_very_satisfied
                                 </span>
                                 <p>baixo</p>
                              </div>
                           )              
                        )) }
                     </div>
                  </div>

                  <p className={ styles.info }>
                     *Recomendação nacional de consumo máximo por mês: 150kwh, 10m3, 15m3*
                  </p>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Dashboard;