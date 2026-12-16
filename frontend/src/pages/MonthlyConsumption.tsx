
// import css
import styles from '@styles/pages/MonthlyConsumption.module.css';

/*
// import images
import navigation_img from '@images/utils/navigator.png';
import leftArrow_img from '@images/utils/left_arrow.png';
import rightArrow_img from '@images/utils/right_arrow.png';
import goback_img from '@images/utils/back.png';
import delete_img from '@images/utils/delete.png';
import loading_img from '@images/utils/loading.png';
*/

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';

// import interfaces
import type { iModalConfig } from '@interfeces/frontend/Modal.interface';
import type { 
   MonthlyConsumptionResponseDTO, 
   //UpdateMonthlyConsumptionDTO
} from '@DTOs/monthlyConsumption.dtos';
import type { TariffResponseDTO } from '@DTOs/Tariffs.dtos';

// import hooks
import { useState, useEffect, useContext } from 'react';
//import { Link } from 'react-router-dom';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';
import { tariffService } from '@services/Tariffs.service';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';



// monthly consumption
const MonthlyConsumption = () => {
   //// variables
   const [ modal_display, setModal_display ] = useState<boolean>(false);
   const [ modal_title, setModal_title ] = useState<string>('');
   const [ modal_msg, setModal_msg ] = useState<string>('');
   const [ modal_btt, setmodal_btt ] = useState<boolean | string>(false);
   const [ modal_btt_2, setModal_btt_2 ] = useState<boolean | string>(false);
   //const [ isMonthCons, setIsMonthCons ] = useState<boolean>(false);
   //const [ isEditMonthCons, setIsEditMonthCons ] = useState<boolean>(false);
   //const [ changeMonthCons, setChangeMonthCons ] = useState<boolean>(false);
   const [ monthConsList, setMonthConsList ] = useState<MonthlyConsumptionResponseDTO[]>([{
      id: '', year: 0, month: 0, energy_kwh: 0, water_m3: 0, gas_m3: 0,
      created_at: new Date, updated_at: new Date
   }]);
   const [ tariffs, setTariffs ] = useState<TariffResponseDTO>({
      id: '', energy_tariff: 0, water_tariff: 0, gas_tariff: 0,
      created_at: new Date, updated_at: new Date,
   })
   const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   //const currentMonthCons = monthConsList[currentIndex] ?? null;
   //const [ energy_kwh, setEnergy_kwh ] = useState<number>(0);
   //const [ water_m3, setWater_m3 ] = useState<number>(0);
   //const [ gas_m3, setGas_m3 ] = useState<number>(0);
   //const [ month, setMonth ] = useState<number>(0);
   //const [ year, setYear ] = useState<number>(0);
   const [ monthConsID, /*setMonthConsID*/ ] = useState<string>('');   
   //const currentData = new Date().getFullYear();
   const { /*loading,*/ setLoading } = useContext(LoadingContext);
   
   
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


   // fetch month cons - get
   const fetchMonthCons = async () => {
      const response = await monthlyConsumptionService.getMonthConsService();    
      if(!response.success || !response.data) console.error('⚠️ Unexpected return from API:', response);
      
      if(response.data && response.data.length === 0){
         setMonthConsList([]);
         setCurrentIndex(0);
         //setIsMonthCons(false);
         //setChangeMonthCons(true);
         return;
      }

      // sort datas
      const sortedResponse = [...response.data!].sort((a, b) => {
         const dateA = new Date(a.year, a.month - 1).getTime();
         const dateB = new Date(b.year, b.month - 1).getTime();
         return dateA - dateB; // (older → latest)
      });

      // set month cons
      setMonthConsList(sortedResponse);
      setCurrentIndex(0);
      //setIsMonthCons(true);
      //setChangeMonthCons(false);
   };

   
   // check month cons - get
   useEffect(() => {
      const getMonthCons = async () => {
         try{
            await fetchMonthCons()
         }
         catch(error){
            console.error('❌ Error at check month cons: ', error);
            
            //setIsMonthCons(false);
            //setChangeMonthCons(true);
         }
      };
      getMonthCons();
   }, []);


   // fetch tariffs - get
   const fetchTariffs = async () => {
      const response = await tariffService.getTariffService();
      if(!response.success || !response.data) {
         console.error('⚠️ Unexpected return from API:', response);
         return;
      }
      
      setTariffs(response.data);
      return;
   };


   // check fetchTariffs - get
   useEffect(() => {
      const getTariffs = async () => {
         try{
            await fetchTariffs()
         }
         catch(error){
            console.error('❌ Error at check tariffs: ', error);            
         }
      };
      getTariffs();
   }, []);

   // prev month
   const goPrev = () => {
      if(currentIndex > 0) setCurrentIndex(prev => prev - 1);
   };

   // next month
   const goNext = () => {
      if(currentIndex < monthConsList.length - 1) setCurrentIndex(prev => prev + 1);
   };
   
   /*
   // create monthCons
   const createMonthCons = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);
      
      // monthCons data setup
      const data = {
         year, month, energy_kwh,
         water_m3, gas_m3
      };

      try{
         const response = await monthlyConsumptionService.createMonthConsService(data);
         if(!response){
            console.error('⚠️ Unexpected return from API:', response);
         }

         modal_config({
            title: 'Sucesso ✔️', 
            msg: `Mês de consumo registrado com sucesso`, 
            btt1: false, btt2: false, display: true
         });

         // refresh month cons
         await fetchMonthCons();

         setTimeout(() => {
            closeModal();
            setChangeMonthCons(false);
            setLoading(false);
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at create monthly consumption: ', error);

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
   // edit month cons
   const editMonthCons = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      // monthCons data setup
      const data: UpdateMonthlyConsumptionDTO = {};
      if(energy_kwh !== 0) { data.energy_kwh = energy_kwh } 
      if(water_m3 !== 0) { data.water_m3 = water_m3 } 
      if(gas_m3 !== 0) { data.gas_m3 = gas_m3 } 

      try{
         const response = await monthlyConsumptionService.updateMonthConsService(monthConsID, data);
         if(!response){
            console.error('⚠️ Unexpected return from API:', response);
         }

         modal_config({
            title: 'Sucesso ✔️', 
            msg: `Mês de consumo atualizado com sucesso`, 
            btt1: false, btt2: false, display: true
         });

         // refresh month cons
         await fetchMonthCons();

         setTimeout(() => {
            closeModal();
            setChangeMonthCons(false);
            setLoading(false);
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at update monthly consumption: ', error);

         modal_config({
            title: 'Erro ❌', 
            msg: 
               energy_kwh > 999 || 
               water_m3 > 999 || 
               gas_m3 > 999 ? `Valor do mês de consumo muito alto` : `${error}`, 
            btt1: false, btt2: 'Tentar novamente', display: true
         });

         setLoading(false);
      }
   };
   */

   /*
   // delete month cons confirmation
   const deleteConfirm = (id: string) => {
      setMonthConsID(id);

      modal_config({
         title: 'Espere ❕', 
         msg: `Tem certeza que deseja \n deletar o mês de consumo ?`, 
         btt1: 'Tenho certeza', btt2: 'Voltar', display: true
      });
   };
   */

   // delete month cons
   const deleteMonthCons = async () => {
      setLoading(true);

      try{
         await monthlyConsumptionService.deleteMonthConsService(monthConsID);

         // refresh data
         await fetchMonthCons();

         modal_config({
            title: 'Sucesso ✔️', 
            msg: `Mês de consumo deletado com sucesso`, 
            btt1: false, btt2: false, display: true
         });

         setTimeout(async () => {
            closeModal();
            setLoading(false);    
         }, 4000);

      }
      catch(error){
         console.error('❌ Error at delete monthly consumption: ', error);

         modal_config({
            title: 'Erro ❌', 
            msg: `${ error }`, 
            btt1: false, btt2: 'Tentar novamente', display: true
         });

         setLoading(false);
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
      <div className='container'>
         { /* modal */ }
         <Modal 
            title={ modal_title }
            msg={ modal_msg }
            btt1={ modal_btt }
            btt2={ modal_btt_2 }
            display={ modal_display }
            onClose={ closeModal }
            modalEvent={ deleteMonthCons }
         />   

         {/* navbar */}
         <Navbar />

         <div className='homepage'>
            {/* sidebar */}
            <Sidebar />
            
            <div className={ styles.data_container }>
               <div className={ styles.options }>
                  <div className={ styles.month }>
                     <button type='button' onClick={ goPrev }>
                        <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Anterior">
                           arrow_circle_left
                        </span>
                     </button>

                     <h1>
                        Mês de consumo - {
                           monthConsList[currentIndex].month <= 9 ? `0${monthConsList[currentIndex].month}` : monthConsList[currentIndex].month
                        }/{monthConsList[currentIndex].year}
                     </h1>
                     
                     <button type='button' onClick={ goNext }>
                        <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Próximo">
                           arrow_circle_right
                        </span>
                     </button>
                  </div>

                  <div className={ styles.buttons }>
                     <button className={ styles.create }>
                        <span className="material-symbols-outlined">add</span>
                        Criar consumo
                     </button>

                     <button className={ styles.edit }>
                        <span className="material-symbols-outlined">edit_square</span>
                        Editar consumo
                     </button>
                     
                     <button className={ styles.delete }>
                        <span className="material-symbols-outlined">delete</span>
                        Excluir consumo
                     </button>
                  </div>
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

                        <div className={ `${styles.cost} ${styles.cost_water}` }>
                           <div className={ `${styles.span_container} ${styles.water_container}` }>
                              <span className="material-symbols-outlined">water_drop</span>
                           </div>
                           <h2>R$ { (tariffs.water_tariff * monthConsList[currentIndex].water_m3).toFixed(2) }</h2>
                        </div>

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
                     <p>Detalhes do consume</p>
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

            { /*
            {
               changeMonthCons ? (
                  <div className={ styles.data_container }>
                     <div className={ styles.data_register_container }>
                        <form
                           method="post"
                           onSubmit={ isMonthCons && isEditMonthCons ? editMonthCons : createMonthCons }
                        >
                           { isEditMonthCons ? (
                              <h1>Edite o mês de consumo</h1>
                           ) : (
                              <h1>Registre o mês de consumo</h1>
                           ) }
                        
                           <input
                              type="number" name="month"
                              placeholder={ 
                                 isEditMonthCons ? `Mês de consumo: ${currentMonthCons?.month}` : 'Mês de consumo (ex: 12)' 
                              }
                              autoComplete='off'
                              min="1" max="12"
                              onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setMonth(Number(e.target.value)) }
                           />
                           <input
                              type="number" name="year"
                              placeholder={ 
                                 isEditMonthCons ? `Ano de consumo: ${currentMonthCons?.year}` : 'Ano de consumo (ex: 2026)' 
                              }
                              autoComplete='off'
                              min={ currentData } max={ currentData }
                              onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setYear(Number(e.target.value)) }
                           />
                           <input
                              type="number" name="energy_kwh"
                              placeholder={ 
                                 isEditMonthCons ? `Consumo de energia: ${currentMonthCons?.energy_kwh}` : 'Consumo de energia (ex: 250.50)' 
                              }
                              autoComplete='off'
                              step="0.01" min="0"
                              onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setEnergy_kwh(Number(e.target.value)) }
                           />
                           <input
                              type="number" name="water_m3"
                              placeholder={ 
                                 isEditMonthCons ? `Consumo de água: ${currentMonthCons?.water_m3}` : 'Consumo de água (ex: 14.25)' 
                              }
                              autoComplete='off'
                              step="0.01" min="0"
                              onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setWater_m3(Number(e.target.value)) }
                           />
                           <input
                              type="number" name="gas_m3"
                              placeholder={ 
                                 isEditMonthCons ? `Consumo de gás: ${currentMonthCons?.gas_m3}` : 'Consumo de gás (ex: 8.75)' 
                              }
                              autoComplete='off'
                              step="0.01" min="0"
                              onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setGas_m3(Number(e.target.value)) }
                           />

                           { loading ? (
                              <>
                                 <img 
                                    src={ loading_img } 
                                    alt="loading_png"
                                    className='loading_img' 
                                 />
                                 <p className='loading_msg'>
                                    Carregando...
                                 </p>
                              </>
                           ) : (
                              <button type='submit'>
                                 ENVIAR
                              </button>
                           )}
                        </form>

                        <div className={ styles.instructions }>
                           <h1>Formas de encontrar consumo elétrico(exemplo): </h1>
                           
                           <ul>
                              <li>. Conta de Luz (Fatura)</li>
                              <li>. Consumo de um Aparelho Específico</li>
                              <li>. Usando Ferramentas e Dispositivos</li>
                              <li>. Identificando Fugas de Energia</li>
                           </ul>
                        </div>
                     </div>

                     { isMonthCons && (
                        <div 
                           className={ styles.goBack }
                           onClick={ () => {
                              setChangeMonthCons(false);
                              setIsEditMonthCons(false);
                           } }
                        >
                           <img src={ goback_img } alt="goback_img" />
                           <h2>Voltar</h2>                        
                        </div>
                     ) }
                  </div>
               ) : (
                  <div className={ styles.data_container }>
                     { loading ? (
                        <>
                           <img 
                              src={ loading_img } 
                              alt="loading_png"
                              className='loading_img' 
                           />
                        </>
                     ) : (
                        <div className={ styles.btts_container }>
                           <button 
                              type='button' 
                              onClick={ () => setChangeMonthCons(true) }
                              className={ styles.create_btt }
                           >
                              CRIAR CONSUMO
                           </button>
                           <button 
                              type='button' 
                              onClick={ () => { 
                                 setChangeMonthCons(true);
                                 setIsEditMonthCons(true); 
                                 setMonthConsID(currentMonthCons?.id); 
                              } }
                           >
                              EDITAR CONSUMO
                           </button>
                        </div>
                     ) }           

                     <div className={ styles.data }>
                        <div className={ styles.data_navigate }>
                           { monthConsList.length > 1 && (
                              <span className="tooltip tooltip_btt" data-tooltip="Anterior" onClick={goPrev}>
                                 <img
                                    src={ leftArrow_img }
                                    alt="left_arrow"
                                 />
                              </span>
                           ) }

                           { currentMonthCons?.month < 10 ? (
                              <h1>
                                 Mês de consumo - 0{ currentMonthCons?.month }/{ currentMonthCons?.year }
                              </h1>
                           ) : (
                              <h1>
                                 Mês de consumo - { currentMonthCons?.month }/{ currentMonthCons?.year }
                              </h1>
                           ) }
                           
                           { monthConsList.length > 1 && (
                              <span className="tooltip tooltip_btt" data-tooltip="Próximo" onClick={ goNext }>
                                 <img
                                    src={ rightArrow_img }
                                    alt="right_arrow"
                                 />
                              </span>
                           ) }
                        </div>

                        <div className={ styles.data_registers }>
                           <div className={ `${styles.cards} ${styles.energy}` }>
                              <h1>Consumo de Energia</h1>

                              <h2>{ currentMonthCons?.energy_kwh } Kwh</h2>
                           </div>
                           <div className={ `${styles.cards} ${styles.water}` }>
                              <h1>Consumo de Água</h1>

                              <h2>{ currentMonthCons?.water_m3 } m3</h2>                     
                           </div>
                           <div className={ `${styles.cards} ${styles.gas}` }>
                              <h1>Consumo de Gás</h1>

                              <h2>{ currentMonthCons?.gas_m3 } m3</h2>
                           </div>
                        </div>

                        <div 
                           className={ `${styles.data_delete} tooltip tooltip_btt` } 
                           data-tooltip="Deletar"
                           onClick={ () => deleteConfirm(currentMonthCons?.id) }
                        >
                           <img src={ delete_img } alt="delete_img" />
                        </div>
                     </div>

                     <div className={ styles.info }>
                        <Link to='/'>                  
                           <h2>Conferir resumo dos meses de consumo</h2>
                        </Link>
                        <img src={ navigation_img } alt="navigation_img" />
                     </div>
                  </div>
               )
            }            
            */ }
         </div>
      </div>
   );
};

export default MonthlyConsumption;