/* eslint-disable react-hooks/exhaustive-deps */

// import css
import styles from '@styles/pages/Dashboard.module.css';

// import images
//import loading_img from '@images/utils/loading.png';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import MonthlyResume from '@components/MonthlyResume';
import TotalUsage from '@components/TotalUsage';

// import interfaces
import type { iModalConfig } from '@interfeces/frontend/Modal.interface';
import type { 
   MonthlyConsumptionResponseDTO,
   MonthlyConsumptionSummaryDTO
} from '@DTOs/monthlyConsumption.dtos';
import type { TariffResponseDTO } from '@DTOs/Tariffs.dtos';

// import hooks
import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import services
import { tariffService } from '@services/Tariffs.service';
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';
import { userService } from '@services/User.service';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';



// homepage
const Dashboard = () => {
   //// variables
   const navigate = useNavigate();
   const [ modal_display, setModal_display ] = useState<boolean>(false);
   const [ modal_title, setModal_title ] = useState<string>('');
   const [ modal_msg, setModal_msg ] = useState<string>('');
   const [ modal_btt, setmodal_btt ] = useState<boolean | string>(false);
   const [ modal_btt_2, setModal_btt_2 ] = useState<boolean | string>(false);
   const [ modal_event, setModal_event ] = useState<string>('');   
   const [ tariffs, setTariffs ] = useState<TariffResponseDTO>({
      id: "", energy_tariff: 0, water_tariff: 0, gas_tariff: 0, 
      created_at: new Date(), updated_at: new Date(),
   });
   const [ monthConsList, setMonthConsList ] = useState<MonthlyConsumptionResponseDTO[]>([]);
   const [ consumptionScore, setConsumptionScore ] = useState<number>(0);
   const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   const [ energySummary, setEnergySummary ] = useState<MonthlyConsumptionSummaryDTO>();
   const [ waterSummary, setWaterSummary ] = useState<MonthlyConsumptionSummaryDTO>();
   const [ gasSummary, setGasSummary ] = useState<MonthlyConsumptionSummaryDTO>();
   //const months = [ '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro' ];
   const [ redirect, setRedirect ] = useState<boolean>(false);


   //// contexts
   const { /*loading,*/ setLoading } = useContext(LoadingContext);


   //// functions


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

   // modal event handler
   const modalEventHandler = () => {
      if(modal_event === 'tariffs_notfound') navigate('/tarifas');
      if(modal_event === 'monthCons_notfound') navigate('/consumosMensais');
   };

   // redirect
   useEffect(() =>{
      if(redirect){
         const clearMessage = setTimeout(() =>{
            modal_config({
               title: '', msg: '', btt1: false, 
               btt2: false, display: false
            });

            navigate('/registro');       
         }, 4000);

         return () =>{
            clearTimeout(clearMessage);
         };
      }
   }, [redirect, navigate]);

   // fetch user
   const fetchUser = async () => {
      const response = await userService.getUser();
      if(!response) throw new Error('❌ Usuário não encontrado');
   };

   // fetch tariffs
   const fetchTariffs = async () => {
      const response = await tariffService.getTariffService();
      if(!response) throw new Error('❌ Erro ao achar as tarifas');

      // set tariffs
      setTariffs(response);
   };

   // fetch monthly consumptions
   const fetchMonthCons = async () => {
      const response = await monthlyConsumptionService.getMonthConsService();
      if(!response) throw new Error('❌ Erro ao achar os meses de consumo');

      // sort datas
      const sortedResponse = [...response].sort((a, b) => {
         const dateA = new Date(a.year, a.month - 1).getTime();
         const dateB = new Date(b.year, b.month - 1).getTime();
         return dateA - dateB; // (older → latest)
      });

      // set month cons
      setMonthConsList(sortedResponse);

      // set consumption score
      sortedResponse.map(month => {
         setConsumptionScore(
            ((month.energy_kwh / 150) + (month.water_m3 / 10) + (month.gas_m3 / 15)) / 3
         );
      }); 
   };

   // fetch monthly consumptions summary
   const fetchMonthConsSummary = async () => {
      // energy
      const energy_response = await monthlyConsumptionService.getMonthConsSummaryService('energy_kwh');
      if(!energy_response) throw new Error('❌ Erro ao achar o resumo de consumos de energia');
      setEnergySummary(energy_response);

      // water
      const water_response = await monthlyConsumptionService.getMonthConsSummaryService('water_m3');
      if(!water_response) throw new Error('❌ Erro ao achar o resumo de consumos de água');
      setWaterSummary(water_response);

      // gas
      const gas_response = await monthlyConsumptionService.getMonthConsSummaryService('gas_m3');
      if(!gas_response) throw new Error('❌ Erro ao achar o resumo de consumos de gás');
      setGasSummary(gas_response);
   };

   // fetch safes
   const fetchUserSafe = async () => {
      try{
         await fetchUser();
         return { ok: true };
      }catch(error){
         return { ok: false, error };
      }
   };
   const fetchTariffsSafe = async () => {
      try{
         await fetchTariffs();
         return { ok: true };
      }catch(error){
         return { ok: false, error };
      }
   };
   const fetchMonthConsSafe = async () => {
      try{
         await fetchMonthCons();
         return { ok: true };
      }catch(error){
         return { ok: false, error };
      }
   };
   const fetchMonthConsSummarySafe = async () => {
      try{
         await fetchMonthConsSummary();
         return { ok: true };
      }catch(error){
         return { ok: false, error };
      }
   };

   // check datas
   useEffect(() => {
      const loadData = async () => {
         setLoading(true);

         // user
         const user = await fetchUserSafe();
         if(!user.ok){
            console.error('❌ Error at check user: ', user.error);
            setLoading(false);
            
            modal_config({
               title: 'Erro ❌', 
               msg: `${ user.error }, \n você será redirecionado...`, 
               btt1: false, btt2: false, display: true
            });

            setRedirect(true);
            return;
         }

         // tariffs
         const tariffs = await fetchTariffsSafe();
         if(!tariffs.ok){
            console.error('❌ Error at check tariffs: ', tariffs.error);
            setLoading(false);

            setModal_event('tariffs_notfound'); // call btt1 event

            modal_config({
               title: 'Espere ❕', 
               msg: `${ tariffs.error }, \n Registre agora suas Tarifas de consumo`, 
               btt1: 'Registrar', btt2: false, display: true
            });

            return;
         }

         // month cons
         const monthCons = await fetchMonthConsSafe();
         if(!monthCons.ok){
            console.error('❌ Error at check monthly consumptions: ', monthCons.error);
            setLoading(false);

            modal_config({
               title: 'Erro ❌', 
               msg: `${ monthCons.error }`, 
               btt1: false, btt2: 'Tentar novamente', display: true
            });

            return;
         }

         // month cons summary
         const monthConsSummary = await fetchMonthConsSummarySafe();
         if(!monthConsSummary.ok){
            console.error('❌ Error at check monthly consumptions summary: ', monthConsSummary.error);
            setLoading(false);

            modal_config({
               title: 'Erro ❌', 
               msg: `${ monthConsSummary.error }`, 
               btt1: false, btt2: 'Tentar novamente', display: true
            });

            return;
         }
      };

      loadData();
      setLoading(false);
   }, []);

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

   useEffect(() => {
      if (monthConsList.length > 0) console.log(monthConsList)
   }, [monthConsList])

   //// jsx


   return (
      <div className='container'>
         { /* modal */ }
         <Modal 
            title={ modal_title }
            msg={ modal_msg }
            btt1={ modal_btt }
            btt2={ modal_btt_2 }
            display={ modal_display }
            onClose={ closeModal }
            modalEvent={ modalEventHandler }
         />     
     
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
                           <button>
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
                     <button>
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
                           <p key={ month.id }>{ month.month }</p>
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
                        { monthConsList && monthConsList.map(month => (
                           consumptionScore > 1 ? (
                              <span key={month.id} className={`material-symbols-outlined ${styles.bad_consumption}`}>
                                 thumb_down
                              </span>
                           ) : (
                              <span key={month.id} className={`material-symbols-outlined ${styles.good_consumption}`}>
                                 thumb_up
                              </span>
                           )              
                        )) }
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Dashboard;