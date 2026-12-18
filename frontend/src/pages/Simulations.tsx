/* eslint-disable react-hooks/exhaustive-deps */

// imports
import { useState, useEffect, /*useContext*/ } from 'react';

// import css
import styles from '@styles/pages/simulations/Simulations.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import DonutChart from '@components/DonutChart';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { SimulationResponseDTO, targetType } from '@DTOs/Simulations.dtos';

// import services
import { simulationsService } from '@services/Simulations.service';

// import context
//import { LoadingContext } from '@contexts/Loading/Loading.context';

// utils
//type ButtonType = 'energy' | 'water' | 'gas' | 'all' | null;



// simulations
const Simulations = () => {
   // variables
   //const [ isSimulation, setIsSimulation ] = useState<boolean>(false);
   //const [ changeSimulation, setChangeSimulation ] = useState<boolean>(false);
   const [ targetTypeButton, setTargetTypeButton ] = useState<targetType>('all');
   const simulationEmpty: SimulationResponseDTO = {
      id: '', target_type: targetTypeButton, reduction_percent: 0, monthly_saving: 0, 
      annual_saving: 0, environmental_impact: 0, feedback: '', created_at: new Date()
   }
   const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   const [ simulationsList, setSimulationsList ] = useState<SimulationResponseDTO[]>([simulationEmpty]);
   const [ simulationsFilteredList, setSimulationsFilteredList ] = useState<SimulationResponseDTO[]>([simulationEmpty]);
   //const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   //const currentSimulation = simulationsList[currentIndex] ?? null;
   //const [ simulationID, setSimulationID ] = useState<string>('');
   //const [ hasAnySimulation, setHasAnySimulation ] = useState<boolean>(false);
   //const [ target_type, setTargetType ] = useState<targetType>('all');
   //const [ reduction_percent, setReductionPercent ] = useState<number>(0);
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });

   // context
   //const { loading setLoading } = useContext(LoadingContext);


   // modal advice
   const modalAdvice: iModal = 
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

   
   /*
   // modal config
   const modal_config = ({ title, msg, btt1, btt2, display }: iModalConfig) => {
      setModal_title(title ?? '');
      setModal_msg(msg ?? '');
      setmodal_btt(btt1 ?? false);
      setModal_btt_2(btt2 ?? false);
      setModal_display(display ?? false);
   };   

   // close modal
   const closeModal = () =>{
      modal_config({
         title: '', msg: '', btt1: false, 
         btt2: false, display: false
      });
   };
   */


   // check simulations - get
   useEffect(() => {
      const getSimulations = async () => {
         try{
            const response = await simulationsService.getSimulationService();
            if (!response.success || !response.data) throw new Error(response.errorMessage);
            if (response.data.length == 0) return;

            /*
            // if exist any simulation - global
            const hasAny = response.data! && response.data.length > 0;
            setHasAnySimulation(hasAny);

            // if there's no simulations
            if(!hasAny){
               setSimulationsList([]);
               setCurrentIndex(0);
               setIsSimulation(false);
               setChangeSimulation(true);
               setLoading(false);
               return;
            }

            // if exist some simulation
            setIsSimulation(true);
            setChangeSimulation(false);
            setLoading(false);

            
            setSimulationsList(filtered);
            setCurrentIndex(0);
            setIsSimulation(true);
            setChangeSimulation(false);
            */

            setSimulationsList(response.data);

            /*
            // filter simulation
            const filtered = response.data.filter(s => s.target_type === targetTypeSelected);
            if(!filtered || filtered.length === 0) return;
           
            setSimulationsFilteredList(filtered);
            */   
         }
         catch(error){
            console.error('❌ Error at check simulations: ', error);

            setModal({
               title: 'Espere ❕', 
               msg: `${error}`, 
               bttClose: 'Tentar novamente', bttEvent: false, 
               display: true,
               onClose: closeModal
            });
         }
      };
      getSimulations();
   }, []);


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
   }, [targetTypeButton, setTargetTypeButton, simulationsList, setSimulationsList]);


   /*
   // create simulation
   const createSimulation = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      // simulations data setup
      const data = {
         target_type,
         reduction_percent
      };

      try{
         const response = await simulationsService.createSimulationService(data);
         if(!response){
            console.error('⚠️ Unexpected return from API:', response);
         }
         
         modal_config({
            title: 'Sucesso ✔️', 
            msg: `Simulação registrada com sucesso`, 
            btt1: false, btt2: false, display: true
         });

         // refresh simulations
         await fetchSimulations();

         setTimeout(() => {
            closeModal();
            setChangeSimulation(false);
            setLoading(false);
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at create simulation: ', error);

         modal_config({
            title: 'Erro ❌', 
            msg: `${ error }`, 
            btt1: false, btt2: 'Tentar novamente', display: true
         });

         setLoading(false);
      }
   };
   */


   // prev simulation
   const goPrev = () => {
      if(simulationsFilteredList.length > 0 && currentIndex > 0) setCurrentIndex(prev => prev - 1);
   };


   // next simulation
   const goNext = () => {
      if(simulationsFilteredList.length > 0 && currentIndex < simulationsFilteredList.length - 1) setCurrentIndex(prev => prev + 1);
   };


   /*
   // delete simulation confirmation
   const deleteConfirm = (id: string) => {
      setSimulationID(id);

      modal_config({
         title: 'Espere ❕', 
         msg: `Tem certeza que deseja \n deletar a simulação ?`, 
         btt1: 'Tenho certeza', btt2: 'Voltar', display: true
      });
   };


   // delete simulation
   const deleteSimulation = async () => {
      setLoading(true);

      try{
         await simulationsService.deleteSimulationService(simulationID);

         // refresh data
         await fetchSimulations();

         modal_config({
            title: 'Sucesso ✔️', 
            msg: `Simulação deletada com sucesso`, 
            btt1: false, btt2: false, display: true
         });

         setTimeout(async () => {
            closeModal();
            setLoading(false);
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at delete simulations: ', error);

         modal_config({
            title: 'Erro ❌', 
            msg: `${ error }`, 
            btt1: false, btt2: 'Tentar novamente', display: true
         });

         setLoading(false);
      }
   };
   */


   /*
   // consume check
   const consumeCheck = () => {
      return selectedButton == 'energy' ? 'energia' 
      : selectedButton == 'water' ? 'água' 
      : selectedButton == 'gas' ? 'gás' 
      : selectedButton == 'all' ? 'todas as contas' 
      : 'sem conta'
   };
   */


   const targetTypeCheck = (targetType: targetType): string => {
      if (targetType == 'energy') return 'energia';
      if (targetType == 'water') return 'água';
      if (targetType == 'gas') return 'gás';
      if (targetType == 'all') return 'todas';
      else return '';
   };


   //// jsx


   return (
      <div className='container'>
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
                     insert_chart
                  </span>

                  <div className={ styles.title }>
                     <h1>Simulações de economia</h1>
                     <p>Simule reduções de consumo e veja o impacto financeiro e ambiental</p>
                  </div>

                  <button type='button'>
                     <span className="material-symbols-outlined">add</span>
                     Criar simulação
                  </button>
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
                     <button type='button' onClick={ goPrev }>
                        <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Anterior">
                           arrow_circle_left
                        </span>
                     </button>

                     <h1>
                        Simulação sobre { simulationsFilteredList[currentIndex].reduction_percent }% 
                        de redução no consumo de { targetTypeCheck(simulationsFilteredList[currentIndex].target_type) }
                     </h1>

                     <button type='button' onClick={ goNext }>
                        <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Próximo">
                           arrow_circle_right
                        </span>
                     </button>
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
               </div>
            </div>
         </div>
      </div>   
   );
};

export default Simulations;