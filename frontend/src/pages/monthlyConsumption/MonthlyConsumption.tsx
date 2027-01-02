
// imports
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/monthlyConsumption/MonthlyConsumption.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import hooks
import useTariffs from '@hooks/tariffs/useTariffs';
import useMonthConsumptions from '@hooks/monthlyConsumption/useMonthConsumptions';


// monthly consumption
const MonthlyConsumption = () => {
   // variables
   const navigate = useNavigate();
   const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });

   // contexts
   const { loading, setLoading } = useContext(LoadingContext);

   // hooks
   const { tariffs, tariffsAdvice } = useTariffs();
   const { monthConsList, setMonthConsList, monthConsAdvice } = useMonthConsumptions();


   // modal advice
   const modalAdvice: iModal = 
      tariffsAdvice.display ? tariffsAdvice :
      monthConsAdvice.display ? monthConsAdvice :
      modal.display ? modal :
      {
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      };

   
   // close modal
   const closeModal = () =>{
      setModal({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });
   };


   // prev month
   const goPrev = () => {
      if(currentIndex > 0) setCurrentIndex(prev => prev - 1);
   };


   // next month
   const goNext = () => {
      if(currentIndex < monthConsList.length - 1) setCurrentIndex(prev => prev + 1);
   };


   // delete month cons confirmation
   const deleteConfirm = (id: string) => {
      setModal({
         title: 'Espere ❕', 
         msg: `Tem certeza que deseja \n deletar o mês de consumo ?`, 
         bttClose: 'Voltar', bttEvent: 'Tenho certeza', 
         display: true,
         onClose: closeModal,
         modalEvent: () => deleteMonthCons(id)
      });
   };


   // delete month cons
   const deleteMonthCons = async (id: string) => {
      setLoading(true);

      try{
         const response = await monthlyConsumptionService.deleteMonthConsService(id);
         if(!response.success) throw new Error(response.errorMessage);

         setLoading(false);    
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Mês de consumo deletado com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(async () => {
            closeModal();
            setCurrentIndex(0);

            if (monthConsList.length == 1) { 
               setMonthConsList([{
                  id: "", year: 0, month: 0, energy_kwh: 0, water_m3: 0, gas_m3: 0, 
                  created_at: new Date(), updated_at: new Date()
               }]);
            }
            else { 
               setMonthConsList((prev) => prev.filter(m => m.id !== id)); 
            }
         }, 4000);

      }
      catch(error){
         console.error('❌ Error at delete monthly consumption: ', error);

         setLoading(false);
         setModal({
            title: 'Espere ❕', 
            msg: `${ error }`, 
            bttClose: 'Tentar novamente', bttEvent: false, 
            display: true,
            onClose: closeModal
         });
      }
   };


   // energy visual percent
   const energyVisualPercent = (energy: number) => {
      if(energy === 0) return 0;
      else if(energy < 50) return 30;
      else if(energy < 100) return 55;
      else if(energy < 200) return 75;
      else return 90; // 69% must be the width limit in container
   }

   // water visual percent
   const waterVisualPercent = (water: number) => {
      if(water === 0) return 0;
      else if(water < 10) return 15;
      else if(water < 20) return 35;
      else if(water < 30) return 55;
      else return 90;
   }

   // gas visual percent
   const gasVisualPercent = (gas: number) => {
      if(gas === 0) return 0;
      else if(gas < 10) return 15;
      else if(gas < 20) return 35;
      else if(gas < 30) return 55;
      else return 90;
   }

   
   //// jsx


   return (
      <div className='container' data-testid='monthly_consumption'>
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
               <div className={ styles.options }>
                  <div className={ styles.month }>
                     { monthConsList.length > 1 && (
                        <button type='button' onClick={ goPrev } data-testid='prev_btt'>
                           <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Anterior">
                              arrow_circle_left
                           </span>
                        </button>
                     ) }

                     <h1 className={ monthConsList.length == 1 ? `${styles.no_navigate}` : ''  }>
                        Mês de consumo - {
                           monthConsList[currentIndex].month > 0 && monthConsList[currentIndex].month <= 9 ? 
                           `0${monthConsList[currentIndex].month}` : 
                           monthConsList[currentIndex].month
                        }/{monthConsList[currentIndex].year}
                     </h1>
                     
                     { monthConsList.length > 1 && (
                        <button type='button' onClick={ goNext } data-testid='next_btt'>
                           <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Próximo">
                              arrow_circle_right
                           </span>
                        </button>
                     ) }
                  </div>

                  { loading ? (
                     <Loading />
                  ) : monthConsList[currentIndex].id !== "" ? (
                     <div className={ styles.buttons }>
                        <button type='button' className={ styles.create } onClick={ () => navigate('/consumosMensais/criacao') }>
                           <span className="material-symbols-outlined">add</span>
                           Criar consumo
                        </button>

                        <button type='button' className={ styles.edit } onClick={ () => navigate(`/consumosMensais/edicao/${monthConsList[currentIndex].id}`) }>
                           <span className="material-symbols-outlined">edit_square</span>
                           Editar consumo
                        </button>
                        
                        <button type='button' className={ styles.delete } onClick={ () => deleteConfirm(monthConsList[currentIndex].id) }>
                           <span className="material-symbols-outlined">delete</span>
                           Excluir consumo
                        </button>
                     </div>
                  ) : (
                     <button type='button' className={ `${styles.single_create_btt} ${styles.create}` } onClick={ () => navigate('/consumosMensais/criacao') }>
                        <span className="material-symbols-outlined">add</span>
                        Criar consumo
                     </button>
                  ) }
               </div>

               <div className={ styles.consumptions }>
                  <div className={ `${styles.consumption} ${styles.consumption_energy}` }>
                     <div className={ styles.infos }>
                        <div className={ `${styles.span_container} ${styles.energy_container}` }>
                           <span className="material-symbols-outlined">bolt</span>
                        </div>
                     
                        <h2>Consumo de Energia</h2>
                     </div>
                     
                     <h1>{ monthConsList[currentIndex].energy_kwh.toFixed(2) } Kwh</h1>
                     
                     <div 
                        data-testid='energy_bar'
                        className={ `${styles.bar} ${styles.energy}` }
                        style={{ width: `${energyVisualPercent(monthConsList[currentIndex].energy_kwh)}%` }}
                     ></div>
                  </div>

                  <div className={ `${styles.consumption} ${styles.consumption_water}` }>
                     <div className={ styles.infos }>
                        <div className={ `${styles.span_container} ${styles.water_container}` }>
                           <span className="material-symbols-outlined">water_drop</span>
                        </div>
                     
                        <h2>Consumo de Água</h2>
                     </div>

                     <h1>{ monthConsList[currentIndex].water_m3.toFixed(2) } m3</h1>

                     <div 
                        data-testid='water_bar'
                        className={ `${styles.bar} ${styles.water}` }
                        style={{ width: `${waterVisualPercent(monthConsList[currentIndex].water_m3)}%` }}   
                     ></div>
                  </div>

                  <div className={ `${styles.consumption} ${styles.consumption_gas}` }>
                     <div className={ styles.infos }>
                        <div className={ `${styles.span_container} ${styles.gas_container}` }>
                           <span className="material-symbols-outlined">propane_tank</span>
                        </div>

                        <h2>Consumo de Gás</h2>
                     </div>

                     <h1>{ monthConsList[currentIndex].gas_m3.toFixed(2) } m3</h1>

                     <div 
                        data-testid='gas_bar'
                        className={ `${styles.bar} ${styles.gas}` }
                        style={{ width: `${gasVisualPercent(monthConsList[currentIndex].gas_m3)}%` }}
                     ></div>
                  </div>
               </div>
               
               <div className={ styles.financial_summary }>
                  <div className={ styles.resumes }>
                     <h1>Resumo financeiro do mês</h1>
                     <p>Custo consumo estimado</p>

                     <div className={ styles.costs }>
                        <h1>
                           Custo total: R$ {
                              ((tariffs.energy_tariff * monthConsList[currentIndex].energy_kwh) +
                              (tariffs.water_tariff * monthConsList[currentIndex].water_m3) +
                              (tariffs.gas_tariff * monthConsList[currentIndex].gas_m3)).toFixed(2)
                           }
                        </h1>

                        <hr />

                        <div className={ `${styles.cost} ${styles.cost_energy}` }>
                           <div className={ `${styles.span_container} ${styles.energy_container}` }>
                              <span className="material-symbols-outlined">bolt</span>
                           </div>
                           <h2>R$ { (tariffs.energy_tariff * monthConsList[currentIndex].energy_kwh).toFixed(2) }</h2>
                        </div>
                        
                        <hr />

                        <div className={ `${styles.cost} ${styles.cost_water}` }>
                           <div className={ `${styles.span_container} ${styles.water_container}` }>
                              <span className="material-symbols-outlined">water_drop</span>
                           </div>
                           <h2>R$ { (tariffs.water_tariff * monthConsList[currentIndex].water_m3).toFixed(2) }</h2>
                        </div>

                        <hr />

                        <div className={ `${styles.cost} ${styles.cost_gas}` }>
                           <div className={ `${styles.span_container} ${styles.gas_container}` }>
                              <span className="material-symbols-outlined">propane_tank</span>
                           </div>
                           <h2>R$ { (tariffs.gas_tariff * monthConsList[currentIndex].gas_m3).toFixed(2) }</h2>
                        </div>
                     </div>
                  </div>
               </div>

               <div className={ styles.historic }>
                  <div className={ styles.historic_title }>
                     <h1>Registros e Histórico do mês</h1>
                     <p>Detalhes do consumo</p>
                  </div>

                  <div className={ styles.columns_container }>
                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Conta</h1>
                        </div>
                        
                        <div className={ styles.column_value }>
                           <p>Energia</p>
                           <span className={`material-symbols-outlined ${ styles.energy }`}>bolt</span>
                        </div>

                        <div className={ styles.column_value }>
                           <p>Água</p>
                           <span className={`material-symbols-outlined ${ styles.water }`}>water_drop</span>
                        </div>

                        <div className={ styles.column_value }>
                           <p>Gás</p>
                           <span className={`material-symbols-outlined ${ styles.gas }`}>propane_tank</span>
                        </div>
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Consumo</h1>
                        </div>
                        <hr />

                        <p className={ styles.values }>{ monthConsList[currentIndex].energy_kwh.toFixed(2) } Kwh</p>
                        <p className={ styles.values }>{ monthConsList[currentIndex].water_m3.toFixed(2) } m3</p>
                        <p className={ styles.values }>{ monthConsList[currentIndex].gas_m3.toFixed(2) } m3</p>
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Tarifa</h1>
                        </div>
                        <hr />

                        <p className={ styles.values }>R$ { tariffs.energy_tariff.toFixed(2) }/ Kwh</p>
                        <p className={ styles.values }>R$ { tariffs.water_tariff.toFixed(2) }/ m3</p>
                        <p className={ styles.values }>R$ { tariffs.gas_tariff.toFixed(2) }/ m3</p>
                     </div>

                     <div className={ styles.column }>
                        <div className={ styles.column_title }>
                           <h1>Custo</h1>
                        </div>
                        <hr />

                        <p className={ styles.values }>R$ { (tariffs.energy_tariff * monthConsList[currentIndex].energy_kwh).toFixed(2) }</p>
                        <p className={ styles.values }>R$ { (tariffs.water_tariff * monthConsList[currentIndex].water_m3).toFixed(2) }</p>
                        <p className={ styles.values }>R$ { (tariffs.gas_tariff * monthConsList[currentIndex].gas_m3).toFixed(2) }</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default MonthlyConsumption;