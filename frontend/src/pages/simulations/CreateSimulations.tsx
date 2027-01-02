
// imports
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/simulations/CreateSimulations.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { CreateSimulationDTO, targetType } from '@DTOs/Simulations.dtos';

// import services
import { simulationsService } from '@services/Simulations.service';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';



const CreateSimulations = () => {
   // variables
   const navigate = useNavigate();
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const [ simulation, setSimulation ] = useState<CreateSimulationDTO>({
      reduction_percent: 0, target_type: 'energy'
   });
   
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


   // create simulation
   const handleForm = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      try{
         const response = await simulationsService.createSimulationService(simulation);
         if(!response.success || !response.data) throw new Error(response.errorMessage); 
         
         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Simulação registrada com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(() => {
            closeModal();
            navigate('/simulacoes');
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at create simulation: ', error);
         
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


   //// jsx


   return (
      <div className='container' data-testid='create_simulations'>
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
                  <button onClick={ () => redirect('/simulacoes') }>
                     <span className="material-symbols-outlined">
                        arrow_back
                     </span>
                     Voltar para simulações
                  </button>

                  <div className={ styles.title }>
                     <h1>Novo registro de simulação</h1>
                     <h2>Preencha as informações de redução de consumo da conta desejada</h2>
                  </div>
               </div>
               
               <div className={ styles.data }>
                  <form
                     method='post'
                     onSubmit={ handleForm }
                  >
                     <div className={ styles.consumes }>
                        <div className={ styles.values }>
                           <label htmlFor="reduction_percent">Porcentagem da redução de consumo</label>
                           <div className={ `${styles.input_container} ${styles.reduction_percent}` }>
                              <span className="material-symbols-outlined">trending_down</span>
                              <input 
                                 data-testid='reduction_input'
                                 required
                                 type="number" name="reduction_percent" 
                                 placeholder="ex: 12%"
                                 autoComplete='off'
                                 min={ 1 } max={ 99 }
                                 onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setSimulation((prev) => ({
                                    ...prev,
                                    reduction_percent: Number(e.target.value)
                                 })) }
                              />
                              <div>
                                 %
                              </div>
                           </div>
                        </div>

                        <div className={ styles.values }>
                           <label htmlFor="target_type">Tipo de conta</label>
                           <div className={ 
                              `${styles.input_container} 
                              ${ 
                                 simulation.target_type == 'energy' 
                                 ? styles.energy : simulation.target_type == 'water'
                                 ? styles.water : simulation.target_type == 'gas'
                                 ? styles.gas : 
                                 styles.target_type
                              }` 
                           }>
                              <span className="material-symbols-outlined">receipt_long</span>
                              <select 
                                 required
                                 title='target_type'
                                 name="target_type"
                                 value={ simulation.target_type }
                                 onChange={ (e: React.ChangeEvent<HTMLSelectElement>) => setSimulation((prev) => ({
                                    ...prev,
                                    target_type: e.target.value as targetType
                                 })) }
                              >
                                 <option value="energy">Energia</option>
                                 <option value="water">Água</option>
                                 <option value="gas">Gás</option>
                                 <option value="all">Todas</option>
                              </select>
                              <div>
                                 {
                                    simulation.target_type == 'energy' 
                                    ? <span className="material-symbols-outlined">bolt</span> : simulation.target_type == 'water'
                                    ? <span className="material-symbols-outlined">water_drop</span> : simulation.target_type == 'gas'
                                    ? <span className="material-symbols-outlined">propane_tank</span> :
                                    <span className="material-symbols-outlined">done_all</span>
                                 }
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
                              onClick={ () => navigate('/simulacoes') }
                              >
                              Cancelar
                           </button>

                           <button
                              className={ styles.save }
                              type='submit'
                              >
                              Salvar simulação
                           </button>
                        </div>
                     ) }
                  </form>

                  <div className={ styles.infos }>
                     <h1>Regra para criar uma simulação</h1>
                     <ul>
                        <li>Escolha uma porcentagem de redução: (Ex: 10%)</li>
                        <li>Selecione um tipo de conta: (Energia, Água, Gás ou Todas)</li>
                        <li>Não é permitido repetir simulações já existentes (ex: "10% de redução sobre energia")</li>
                     </ul>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default CreateSimulations;