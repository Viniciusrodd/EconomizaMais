
// imports
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/tariffs/CreateTariffs.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { CreateTariffDTO } from '@DTOs/Tariffs.dtos';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { tariffService } from '@services/Tariffs.service';


const CreateTariffs = () => {
   // variables
   const navigate = useNavigate();
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const [ tariffs, setTariffs ] = useState<CreateTariffDTO>({
      energy_tariff: 0, water_tariff: 0, gas_tariff: 0
   });

   // contexts
   const { loading, setLoading } = useContext(LoadingContext);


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


   // create tariff
   const handleForm = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      try{
         const response = await tariffService.createTariffService(tariffs);
         if(!response.success || !response.data) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Tarifas registradas com sucesso`, 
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
         console.error('❌ Error at create tariffs: ', error);
         setLoading(false);

         setModal({
            title: 'Espere ❕', 
            msg: 
               tariffs.energy_tariff !== undefined && tariffs.energy_tariff > 999 || 
               tariffs.water_tariff !== undefined && tariffs.water_tariff > 999 || 
               tariffs.gas_tariff !== undefined && tariffs.gas_tariff > 999 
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
      <div className='container' data-testid='create_tariffs'>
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
                  <div className={ styles.title }>
                     <h1>Novo registro de tarifas</h1>
                     <h2>Preencha as informações de tarifas de energia, água e gás</h2>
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
                                 required
                                 id='energy' type="number" name="energy" 
                                 placeholder={ `ex: R$ 0.80 /kwh` }
                                 autoComplete='off' 
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setTariffs(prev => ({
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
                                 required 
                                 id='water' type="number" name="water" 
                                 placeholder={ `ex: R$ 6.50 /m3` }
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setTariffs(prev => ({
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
                                 required
                                 id='gas' type="number" name="gas" 
                                 placeholder={ `ex: R$ 25.00 /m3` }
                                 autoComplete='off'
                                 step="0.01" min="0"
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setTariffs(prev => ({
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
                              Salvar tarifas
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

export default CreateTariffs;