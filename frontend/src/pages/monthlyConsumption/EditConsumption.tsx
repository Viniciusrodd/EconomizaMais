
// imports
import React, { useContext, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// import css
import styles from '@styles/pages/monthlyConsumption/EditConsumption.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { UpdateMonthlyConsumptionDTO } from '@DTOs/monthlyConsumption.dtos';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import hooks
import useMonthConsumption from '@hooks/monthlyConsumption/useMonthConsumption';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';



const EditConsumption = () => {
   // variables
   const navigate = useNavigate();
   const [ updateMonthCons, setUpdateMonthCons ] = useState<UpdateMonthlyConsumptionDTO>({
      energy_kwh: 0, water_m3: 0, gas_m3: 0
   });
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   
   // params
   const { id } = useParams<string>(); 

   // contexts
   const { loading, setLoading } = useContext(LoadingContext);

   // hooks
   const { monthConsumption, monthConsAdvice } = useMonthConsumption(id!);


   // modal advice
   const modalAdvice: iModal = 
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


   // redirect
   const redirect = (path: string) => {
      if (loading) return;
      
      navigate(path);
   };

   
   // edit month consumption
   const handleForm = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      // monthCons data setup
      const data: UpdateMonthlyConsumptionDTO = {};
      if (updateMonthCons.energy_kwh !== 0) data.energy_kwh = updateMonthCons.energy_kwh;
      if (updateMonthCons.water_m3 !== 0) data.water_m3 = updateMonthCons.water_m3;
      if (updateMonthCons.gas_m3 !== 0) data.gas_m3 = updateMonthCons.gas_m3;

      try{
         const response = await monthlyConsumptionService.updateMonthConsService(id!, data);
         if(!response.success || !response.data) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Mês de consumo atualizado com sucesso`, 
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
         console.error('❌ Error at update monthly consumption: ', error);
         setLoading(false);

         setModal({
            title: 'Espere ❕', 
            msg: 
               updateMonthCons.energy_kwh !== undefined && updateMonthCons.energy_kwh > 999 || 
               updateMonthCons.water_m3 !== undefined && updateMonthCons.water_m3 > 999 || 
               updateMonthCons.gas_m3 !== undefined && updateMonthCons.gas_m3 > 999 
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
      <div className='container' data-testid='edit_consumption'>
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
               <div className={ styles.data_header }>
                  <button onClick={ () => redirect('/consumosMensais') }>
                     <span className="material-symbols-outlined">
                        arrow_back
                     </span>
                     Voltar para meses de consumo
                  </button>

                  <div className={ styles.title }>
                     <span className="material-symbols-outlined">edit_square</span>
                     <h1>Editar consumo - { 
                        monthConsumption.month <= 9 ? `0${monthConsumption.month}` : monthConsumption.month 
                     }/{ monthConsumption.year }
                     </h1>
                  </div>
               </div>
               
               <div className={ styles.data }>
                  <form
                     onSubmit={ handleForm }
                     method='post'
                  >
                     <div className={ styles.consumes }>
                        <div className={ styles.values }>
                           <label htmlFor="energy">Consumo de energia</label>
                           <div className={ `${styles.input_container} ${styles.energy}` }>
                              <span className="material-symbols-outlined">bolt</span>
                              <input 
                                 data-testid='energy_input'
                                 type="number" name="energy" 
                                 placeholder={ `consumo atual: ${monthConsumption.energy_kwh.toFixed(2)}` }
                                 autoComplete='off' 
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUpdateMonthCons(prev => ({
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
                                 data-testid='water_input'
                                 type="number" name="water" 
                                 placeholder={ `consumo atual: ${monthConsumption.water_m3.toFixed(2)}` }
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUpdateMonthCons(prev => ({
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
                                 data-testid='gas_input'
                                 type="number" name="gas" 
                                 placeholder={ `consumo atual: ${monthConsumption.gas_m3.toFixed(2)}` }
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUpdateMonthCons(prev => ({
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
                              Salvar alterações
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

export default EditConsumption;