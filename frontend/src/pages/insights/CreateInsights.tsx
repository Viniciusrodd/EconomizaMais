
// imports
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/insights/CreateInsights.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { CreateAIInsightDTO, Consume_type, Insight_category } from '@DTOs/aiInsights.dtos';

// import services
import { aiInsightsService } from '@services/AiInsights.service';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';


const CreateInsights = () => {
   // variables
   const navigate = useNavigate();
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const [ insight, setInsight ] = useState<CreateAIInsightDTO>({
      consume_type: 'energy', insight_category: 'anomalies'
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


   // create insight
   const handleForm = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      try{
         const response = await aiInsightsService.createAiInsightsService(insight);
         if(!response.success || !response.data) throw new Error(response.errorMessage); 
         
         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Insight registrado com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(() => {
            closeModal();
            navigate('/insights');
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at create insight: ', error);
         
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
      <div className='container' data-testid='create_insights'>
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
                  <button onClick={ () => redirect('/insights') }>
                     <span className="material-symbols-outlined">
                        arrow_back
                     </span>
                     Voltar para insights
                  </button>

                  <div className={ styles.title }>
                     <h1>Novo insight de consumo</h1>
                     <h2>Preencha as informações do tipo de consumo e categoria de insight desejada</h2>
                  </div>
               </div>
               
               <div className={ styles.data }>
                  <form
                     method='post'
                     onSubmit={ handleForm }
                  >
                     <div className={ styles.consumes }>
                        <div className={ styles.values }>
                           <label htmlFor="consume_type">Tipo de consumo</label>
                           <div className={ 
                              `${styles.input_container} 
                              ${ 
                                 insight.consume_type == 'energy' 
                                 ? styles.energy : insight.consume_type == 'water'
                                 ? styles.water : insight.consume_type == 'gas'
                                 ? styles.gas : ''
                              }` 
                           }>
                              <span className="material-symbols-outlined">receipt_long</span>
                              <select 
                                 required
                                 title='consume_type'
                                 name="consume_type"
                                 value={ insight.consume_type }
                                 onChange={ (e: React.ChangeEvent<HTMLSelectElement>) => setInsight((prev) => ({
                                    ...prev,
                                    consume_type: e.target.value as Consume_type
                                 })) }
                              >
                                 <option value="energy">Energia</option>
                                 <option value="water">Água</option>
                                 <option value="gas">Gás</option>
                              </select>
                              <div>
                                 {
                                    insight.consume_type == 'energy' 
                                    ? <span className="material-symbols-outlined">bolt</span> : insight.consume_type == 'water'
                                    ? <span className="material-symbols-outlined">water_drop</span> : insight.consume_type == 'gas'
                                    ? <span className="material-symbols-outlined">propane_tank</span> : ''
                                 }
                              </div>
                           </div>
                        </div>

                        <div className={ styles.values }>
                           <label htmlFor="insight_category">Categoria de insight</label>
                           <div className={ `${styles.input_container} ${styles.insight_category}` }>
                              <span className="material-symbols-outlined">clear_all</span>
                              <select 
                                 required
                                 title='insight_category'
                                 name="insight_category"
                                 value={ insight.insight_category }
                                 onChange={ (e: React.ChangeEvent<HTMLSelectElement>) => setInsight((prev) => ({
                                    ...prev,
                                    insight_category: e.target.value as Insight_category
                                 })) }
                              >
                                 <option value="anomalies">Anomalias</option>
                                 <option value="patterns">Padrões</option>
                                 <option value="tips">Dicas</option>
                              </select>
                              <div>
                                 {
                                    insight.insight_category == 'anomalies' 
                                    ? <span className="material-symbols-outlined">warning</span> : insight.insight_category == 'patterns'
                                    ? <span className="material-symbols-outlined">pattern</span> : insight.insight_category == 'tips'
                                    ? <span className="material-symbols-outlined">lightbulb_2</span> : ''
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
                              onClick={ () => navigate('/insights') }
                              >
                              Cancelar
                           </button>

                           <button
                              className={ styles.save }
                              type='submit'
                              >
                              Criar insight
                           </button>
                        </div>
                     ) }
                  </form>

                  <div className={ styles.infos }>
                     <h1>Regra para criar um insight</h1>
                     <ul>
                        <li>Escolha o tipo de conta: (Energia, Água ou Gás)</li>
                        <li>Escolha uma categoria: (Anomalias, Padrões ou Dicas)</li>
                        <li>Não é permitido repetir combinações já existentes (ex: "Anomalias de energia")</li>
                     </ul>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default CreateInsights;