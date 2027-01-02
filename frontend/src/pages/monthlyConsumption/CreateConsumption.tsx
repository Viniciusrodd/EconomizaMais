
// imports
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/monthlyConsumption/CreateConsumption.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { CreateMonthlyConsumptionDTO } from '@DTOs/monthlyConsumption.dtos';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';


const CreateConsumption = () => {
   // variables
   const navigate = useNavigate();
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const [ monthConsumption, setMonthConsumption ] = useState<CreateMonthlyConsumptionDTO>({
      year: 0, month: 0, energy_kwh: 0, water_m3: 0, gas_m3: 0,
   });
   const currentData = new Date().getFullYear();

   // contexts
   const { loading, setLoading } = useContext(LoadingContext);


   // close modal
   const closeModal = () =>{
      setModal({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });
   };


   // redirect
   const redirect = (path: string) => {
      if (loading) return;
      
      navigate(path);
   };


   // create month consumption
   const handleForm = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      try{
         const response = await monthlyConsumptionService.createMonthConsService(monthConsumption);
         if(!response.success || !response.data) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Mês de consumo registrado com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(() => {
            closeModal();
            navigate('/consumosMensais');
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at create monthly consumption: ', error);
         setLoading(false);

         setModal({
            title: 'Espere ❕', 
            msg: 
               monthConsumption.energy_kwh > 999 || 
               monthConsumption.water_m3 > 999 || 
               monthConsumption.gas_m3 > 999 
               ? `Valor do mês de consumo muito alto` 
               : `${error}`,  
            bttClose: 'Tentar novamente', bttEvent: false, 
            display: true,
            onClose: closeModal
         });
      }
   };


   //// jsx


   return (
      <div className='container' data-testid='create_consumption'>
         { /* modal */ }
         <Modal 
            title={ modal.title }
            msg={ modal.msg }
            bttClose={ modal.bttClose }
            bttEvent={ modal.bttEvent }
            display={ modal.display }
            modalEvent={ modal.modalEvent }
            onClose={ modal.onClose }
         />                     
         
         {/* navbar */}
         <Navbar />

         <div className='homepage'>
            {/* sidebar */}
            <Sidebar />

            <div className={ styles.data_container }>
               <div className={ styles.data_header }>
                  <button onClick={ () => redirect('/consumosMensais') }>
                     <span className="material-symbols-outlined">
                        arrow_back
                     </span>
                     Voltar para meses de consumo
                  </button>

                  <div className={ styles.title }>
                     <h1>Novo registro de consumo</h1>
                     <h2>Preencha as informações do período e leituras de consumo</h2>
                  </div>
               </div>
               
               <div className={ styles.data }>
                  <form
                     onSubmit={ handleForm }
                     method='post'
                  >
                     <div className={ styles.period }>
                        <div className={ styles.period_values }>
                           <div className={ styles.values }>
                              <label htmlFor="month">Mês de consumo</label>
                              <div className={ styles.input_container }>
                                 <span className="material-symbols-outlined">calendar_month</span>
                                 <input 
                                    required
                                    data-testid='month_input'
                                    type="number" name="month" 
                                    placeholder="ex: 12"
                                    autoComplete='off'
                                    min={ 1 } max={ 12 }
                                    onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setMonthConsumption(prev => ({
                                       ...prev, 
                                       month: Number(e.target.value)
                                    })) }
                                 />
                              </div>
                              <p>Mês (1-12)</p>
                           </div>

                           <div className={ styles.values }>
                              <label htmlFor="year">Ano de consumo</label>
                              <div className={ styles.input_container }>
                                 <span className="material-symbols-outlined">calendar_month</span>
                                 <input 
                                    required
                                    data-testid='year_input'
                                    type="number" name="year" 
                                    placeholder={`ex: ${currentData}`}
                                    autoComplete='off'
                                    min={ currentData - 1 } max={ currentData }
                                    onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setMonthConsumption(prev => ({
                                       ...prev, 
                                       year: Number(e.target.value)
                                    })) }
                                 />
                              </div>
                              <p>Ano não deve ser maior que {currentData} ou menor que {currentData - 1}</p>
                           </div>
                        </div>
                     </div>

                     <div className={ styles.consumes }>
                        <div className={ styles.values }>
                           <label htmlFor="energy">Consumo de energia</label>
                           <div className={ `${styles.input_container} ${styles.energy}` }>
                              <span className="material-symbols-outlined">bolt</span>
                              <input 
                                 required
                                 data-testid='energy_input'
                                 type="number" name="energy" 
                                 placeholder="ex: 250.50"
                                 autoComplete='off' 
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setMonthConsumption(prev => ({
                                    ...prev, 
                                    energy_kwh: Number(e.target.value)
                                 })) }
                              />
                              <div>
                                 Kwh
                              </div>
                           </div>
                        </div>

                        <div className={ styles.values }>
                           <label htmlFor="water">Consumo de Água</label>
                           <div className={ `${styles.input_container} ${styles.water}` }>
                              <span className="material-symbols-outlined">water_drop</span>
                              <input 
                                 required
                                 data-testid='water_input'
                                 type="number" name="water" 
                                 placeholder="ex: 14.25"
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setMonthConsumption(prev => ({
                                    ...prev, 
                                    water_m3: Number(e.target.value)
                                 })) } 
                              />
                              <div>
                                 m3
                              </div>
                           </div>
                        </div>

                        <div className={ styles.values }>
                           <label htmlFor="gas">Consumo de Gás</label>
                           <div className={ `${styles.input_container} ${styles.gas}` }>
                              <span className="material-symbols-outlined">propane_tank</span>
                              <input 
                                 required
                                 data-testid='gas_input'
                                 type="number" name="gas" 
                                 placeholder="ex: 8.75"
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setMonthConsumption(prev => ({
                                    ...prev, 
                                    gas_m3: Number(e.target.value)
                                 })) }
                              />
                              <div>
                                 m3
                              </div>
                           </div>
                        </div>
                     </div>
                     
                     { loading ? (
                        <Loading />
                     ) : (
                        <div className={ styles.buttons }>
                           <button
                              className={ styles.cancel }
                              type='button'
                              onClick={ () => navigate('/consumosMensais') }
                              >
                              Cancelar
                           </button>

                           <button
                              className={ styles.save }
                              type='submit'
                              >
                              Salvar consumo
                           </button>
                        </div>
                     ) }
                  </form>

                  <div className={ styles.infos }>
                     <h1>Formas de encontrar consumo elétrico (exemplo)</h1>
                     <ul>
                        <li>Conta de luz (fatura)</li>
                        <li>Consumo de um Aparelho Específico</li>
                        <li>Usando Ferramentas e Dispositivos</li>
                        <li>Identificando Fugas de Energia</li>
                     </ul>
                  </div>
               </div>
            </div>
         </div>       
      </div>
   );
};

export default CreateConsumption;