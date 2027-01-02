/* eslint-disable react-hooks/exhaustive-deps */

// imports
import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/simulations/Simulations.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import DonutChart from '@components/DonutChart';
import Loading from '@components/Loading';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { SimulationResponseDTO, targetType } from '@DTOs/Simulations.dtos';

// import services
import { simulationsService } from '@services/Simulations.service';

// import hooks
import useSimulations from '@hooks/simulations/useSimulations';



// simulations
const Simulations = () => {
   // variables
   const navigate = useNavigate();
   const [ targetTypeButton, setTargetTypeButton ] = useState<targetType>('all');
   const simulationEmpty: SimulationResponseDTO = {
      id: '', target_type: targetTypeButton, reduction_percent: 0, monthly_saving: 0, 
      annual_saving: 0, environmental_impact: 0, feedback: '', created_at: new Date()
   }
   const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   const [ simulationsFilteredList, setSimulationsFilteredList ] = useState<SimulationResponseDTO[]>([simulationEmpty]);
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });

   // hooks
   const { simulationsList, setSimulationsList, simulationAdvice } = useSimulations();

   // context
   const { loading, setLoading } = useContext(LoadingContext);


   // modal advice
   const modalAdvice: iModal = 
      simulationAdvice.display ? simulationAdvice :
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


   // target type select change - check
   useEffect(() => {
      let simulations: SimulationResponseDTO[];
      setCurrentIndex(0);
      
      if (targetTypeButton === 'energy') {
         simulations = simulationsList.filter(s => s.target_type == 'energy');
         setSimulationsFilteredList(simulations.length > 0 ? simulations : [simulationEmpty]);
      };

      if (targetTypeButton === 'water') {
         simulations = simulationsList.filter(s => s.target_type == 'water');
         setSimulationsFilteredList(simulations.length > 0 ? simulations : [simulationEmpty]);
      }
      
      if (targetTypeButton === 'gas') {
         simulations = simulationsList.filter(s => s.target_type == 'gas');
         setSimulationsFilteredList(simulations.length > 0 ? simulations : [simulationEmpty]);
      }
      
      if (targetTypeButton === 'all') {
         simulations = simulationsList.filter(s => s.target_type == 'all');
         setSimulationsFilteredList(simulations.length > 0 ? simulations : [simulationEmpty]);
      }
   }, [targetTypeButton, setTargetTypeButton, simulationsList]);


   // prev simulation
   const goPrev = () => {
      if(simulationsFilteredList.length > 0 && currentIndex > 0) setCurrentIndex(prev => prev - 1);
   };


   // next simulation
   const goNext = () => {
      if(simulationsFilteredList.length > 0 && currentIndex < simulationsFilteredList.length - 1) setCurrentIndex(prev => prev + 1);
   };


   // delete simulation confirmation
   const deleteConfirm = (id: string) => {
      setModal({
         title: 'Espere ❕', 
         msg: `Tem certeza que deseja \n deletar a simulação ?`, 
         bttClose: 'Voltar', bttEvent: 'Tenho certeza', 
         display: true,
         onClose: closeModal,
         modalEvent: () => deleteSimulation(id)
      });
   };


   // delete simulation
   const deleteSimulation = async (id: string) => {
      setLoading(true);

      try{
         const response = await simulationsService.deleteSimulationService(id);
         if(!response.success) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Simulação deletada com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(async () => {
            closeModal();
            setCurrentIndex(0);
            setTargetTypeButton('all');
            setSimulationsList((prev) => prev.filter(s => s.id !== id));
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at delete simulations: ', error);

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
   

   // target type - check
   const targetTypeCheck = (targetType: targetType): string => {
      if (targetType == 'energy') return 'energia';
      if (targetType == 'water') return 'água';
      if (targetType == 'gas') return 'gás';
      if (targetType == 'all') return 'todas';
      else return '';
   };


   //// jsx


   return (
      <div className='container' data-testid='simulations'>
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
               <div className={ styles.simulations_header }>
                  <span className={ `${styles.symbol} material-symbols-outlined` }>
                     finance
                  </span>

                  <div className={ styles.title }>
                     <h1>Simulações de economia</h1>
                     <p>Simule reduções de consumo e veja o impacto financeiro e ambiental</p>
                  </div>

                  { loading ? (
                     <Loading />
                  ) : (
                     <button type='button' onClick={ () => navigate('/simulacoes/criacao') }>
                        <span className="material-symbols-outlined">add</span>
                        Criar simulação
                     </button>
                  ) }
               </div>  

               <div className={ styles.options }>
                  <button 
                     onClick={ () => setTargetTypeButton('all') }
                     className={ targetTypeButton == 'all' ? styles.active : '' }
                  >
                     <span className="material-symbols-outlined">clear_all</span>
                     Todos
                  </button>

                  <button 
                     onClick={ () => setTargetTypeButton('energy') }
                     className={ targetTypeButton == 'energy' ? styles.active : '' }
                  >
                     <span className="material-symbols-outlined">bolt</span>
                     Energia
                  </button>

                  <button 
                     onClick={ () => setTargetTypeButton('water') }
                     className={ targetTypeButton == 'water' ? styles.active : '' }
                  >
                     <span className="material-symbols-outlined">water_drop</span>
                     Água
                  </button>

                  <button 
                     onClick={ () => setTargetTypeButton('gas') }
                     className={ targetTypeButton == 'gas' ? styles.active : '' }
                  >
                     <span className="material-symbols-outlined">propane_tank</span>
                     Gás
                  </button>
               </div>

               <div className={ styles.simulations_container }>
                  <div className={ styles.simulations }>
                     { simulationsFilteredList.length > 1 && (
                        <button type='button' onClick={ goPrev } data-testid='prev_btt'>
                           <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Anterior">
                              arrow_circle_left
                           </span>
                        </button>
                     ) }

                     <h1 className={ simulationsFilteredList.length == 1 ? `${styles.no_navigate}` : ''  }>
                        Simulação sobre { simulationsFilteredList[currentIndex].reduction_percent }% 
                        de redução no consumo de { targetTypeCheck(simulationsFilteredList[currentIndex].target_type) }
                     </h1>

                     { simulationsFilteredList.length > 1 && (
                        <button type='button' onClick={ goNext } data-testid='next_btt'>
                           <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Próximo">
                              arrow_circle_right
                           </span>
                        </button>
                     ) }
                  </div>

                  <div className={ styles.chart_wrapper }>
                     <DonutChart
                        percent={ simulationsFilteredList[currentIndex].reduction_percent }
                     />

                     <div className={ styles.legend }>
                        <div>
                           <span className={`material-symbols-outlined ${styles.reduction}`}>trending_down</span>
                           <p>Redução de: { simulationsFilteredList[currentIndex].reduction_percent }%</p>
                        </div>
                        <div>
                           <span className={`material-symbols-outlined ${styles.annual_economy}`}>calendar_month</span>
                           <p>Economia anual: R$ { simulationsFilteredList[currentIndex].annual_saving }</p>
                        </div>
                        <div>
                           <span className={`material-symbols-outlined ${styles.month_economy}`}>calendar_month</span>
                           <p>Economia mensal: R$ { simulationsFilteredList[currentIndex].monthly_saving }</p>
                        </div>
                        <div>
                           <span className={`material-symbols-outlined ${
                              targetTypeButton == 'energy' 
                              ? styles.energy : targetTypeButton == 'water'
                              ? styles.water : targetTypeButton == 'gas'
                              ? styles.gas :
                              styles.all 
                           }`}>
                              {
                                 targetTypeButton == 'energy' 
                                 ? 'bolt' : targetTypeButton == 'water'
                                 ? 'water_drop' : targetTypeButton == 'gas'
                                 ? 'propane_tank' :
                                 'clear_all'
                              }
                           </span>
                           <p>Impacto estimado: -{ simulationsFilteredList[currentIndex].environmental_impact }kg CO₂ /{ 
                              targetTypeButton == 'energy' 
                              ? 'Kwh' : targetTypeButton == 'water' || targetTypeButton == 'gas'
                              ? 'm3' : 'Kwh e m3' 
                           }</p>
                        </div>
                     </div>
                  </div>

                  <div className={ styles.feedback }>
                     <p>{ simulationsFilteredList[currentIndex].feedback }</p>
                  </div>
                  
                  { loading ? ( 
                     <Loading />
                  ) : simulationsFilteredList[currentIndex].id !== "" && (
                     <button type='button' className={ styles.delete_btt } onClick={ () => deleteConfirm(simulationsFilteredList[currentIndex].id) }>
                        <span className="material-symbols-outlined">delete</span>
                        Excluir simulação
                     </button>
                  ) } 
               </div>
            </div>
         </div>
      </div>   
   );
};

export default Simulations;