
// imports
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/tariffs/EditTariffs.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { UpdateTariffDTO } from '@DTOs/Tariffs.dtos';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { tariffService } from '@services/Tariffs.service';

// import hooks
import useTariffs from '@hooks/tariffs/useTariffs';


const EditTariffs = () => {
   // variables
   const navigate = useNavigate();
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const [ updateTariffs, setUpdateTariffs ] = useState<UpdateTariffDTO>({
      energy_tariff: 0, water_tariff: 0, gas_tariff: 0
   });

   // contexts
   const { loading, setLoading } = useContext(LoadingContext);

   // hooks
   const { tariffs, tariffsAdvice } = useTariffs();


   // modal advice
   const modalAdvice: iModal = 
      tariffsAdvice.display ? tariffsAdvice :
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


   // edit tariff
   const handleForm = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      // tariff data setup
      const data: UpdateTariffDTO = {};
      if (updateTariffs.energy_tariff) data.energy_tariff = updateTariffs.energy_tariff;
      if (updateTariffs.water_tariff) data.water_tariff = updateTariffs.water_tariff;
      if (updateTariffs.gas_tariff) data.gas_tariff = updateTariffs.gas_tariff;

      try{
         const response = await tariffService.updateTariffService(data);
         if(!response.success || !response.data) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Tarifas atualizadas com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(() => {
            closeModal();
            navigate('/tarifas');
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at update tariffs: ', error);
         setLoading(false);

         setModal({
            title: 'Espere ❕', 
            msg: 
               updateTariffs.energy_tariff !== undefined && updateTariffs.energy_tariff > 999 || 
               updateTariffs.water_tariff !== undefined && updateTariffs.water_tariff > 999 || 
               updateTariffs.gas_tariff !== undefined && updateTariffs.gas_tariff > 999 
               ? `Valor de tarifa muito alto` 
               : `${error}`,  
            bttClose: 'Tentar novamente', bttEvent: false, 
            display: true,
            onClose: closeModal
         });
      }
   };


   //// jsx


   return (
      <div className='container' data-testid='edit_tariffs'>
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
                  <button onClick={ () => redirect('/tarifas') }>
                     <span className="material-symbols-outlined">
                        arrow_back
                     </span>
                     Voltar para tarifas
                  </button>

                  <div className={ styles.title }>
                     <span className="material-symbols-outlined">edit_square</span>
                     <h1>Editar Tarifas</h1>
                  </div>
               </div>

               <div className={ styles.data }>
                  <form
                     onSubmit={ handleForm }
                     method='post'
                  >
                     <div className={ styles.consumes }>
                        <div className={ styles.values }>
                           <label htmlFor="energy">Tarifa de energia</label>
                           <div className={ `${styles.input_container} ${styles.energy}` }>
                              <span className="material-symbols-outlined">bolt</span>
                              <input 
                                 data-testid='energy_input'
                                 id='energy' type="number" name="energy" 
                                 placeholder={ `tarifa atual: ${tariffs.energy_tariff.toFixed(2)} Kwh` }
                                 autoComplete='off' 
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUpdateTariffs(prev => ({
                                    ...prev, 
                                    energy_tariff: Number(e.target.value)
                                 })) }
                              />
                              <div>
                                 Kwh
                              </div>
                           </div>
                        </div>

                        <div className={ styles.values }>
                           <label htmlFor="water">Tarifa de Água</label>
                           <div className={ `${styles.input_container} ${styles.water}` }>
                              <span className="material-symbols-outlined">water_drop</span>
                              <input 
                                 data-testid='water_input'
                                 id='water' type="number" name="water" 
                                 placeholder={ `tarifa atual: ${tariffs.water_tariff.toFixed(2)} m³` }
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUpdateTariffs(prev => ({
                                    ...prev, 
                                    water_tariff: Number(e.target.value)
                                 })) }
                              />
                              <div>
                                 m3
                              </div>
                           </div>
                        </div>

                        <div className={ styles.values }>
                           <label htmlFor="gas">Tarifa de Gás</label>
                           <div className={ `${styles.input_container} ${styles.gas}` }>
                              <span className="material-symbols-outlined">propane_tank</span>
                              <input 
                                 data-testid='gas_input'
                                 id='gas' type="number" name="gas" 
                                 placeholder={ `tarifa atual: ${tariffs.gas_tariff.toFixed(2)} m³` }
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUpdateTariffs(prev => ({
                                    ...prev, 
                                    gas_tariff: Number(e.target.value)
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
                              onClick={ () => navigate('/tarifas') }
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

                  <div className={ styles.infos_container }>
                     <div className={ styles.infos }>
                        <h1>Forma de calcular tarifa de Energia</h1>
                        <ul>
                           <li>Valor total / Consumo (Kwh)</li>
                           <hr />
                           <li>R$ 120,00 / 150 Kwh = R$ 0,80 /kwh</li>
                        </ul>
                     </div>

                     <div className={ styles.infos }>
                        <h1>Forma de calcular tarifa de Água</h1>
                        <ul>
                           <li>Valor total / Consumo (m³)</li>
                           <hr />
                           <li>R$ 78,00 / 12 m³ = R$ 6,50 /m³</li>
                        </ul>
                     </div>

                     <div className={ styles.infos }>
                        <h1>Forma de calcular tarifa de Gás</h1>
                        <ul>
                           <li>Valor total / Consumo (m³)</li>
                           <hr />
                           <li>R$ 130,00 / 5,2 m³ = R$ 25,00 /m³</li>
                        </ul>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default EditTariffs;