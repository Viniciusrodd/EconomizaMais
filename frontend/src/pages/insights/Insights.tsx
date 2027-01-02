/* eslint-disable react-hooks/exhaustive-deps */

// imports
import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/insights/Insight.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { AIInsightResponseDTO, Insight_category, Consume_type } from '@DTOs/aiInsights.dtos';

// import services
import { aiInsightsService } from '@services/AiInsights.service';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import hooks
import useInsights from '@hooks/insights/useInsights';


const Insights = () => {
   // variables
   const navigate = useNavigate();
   const [ categoryButton, setCategoryButton ] = useState<Insight_category>('anomalies');
   const insightsEmpty: AIInsightResponseDTO = {
      id: '', input_summary: '', ai_response: '', 
      insight_category: 'anomalies',  consume_type: 'energy', created_at: new Date()
   };
   const [ currentIndex, setCurrentIndex ] = useState<number>(0);
   const [ insightsFilteredList, setInsightsFilteredList ] = useState<AIInsightResponseDTO[]>([insightsEmpty]);
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });

   // hooks
   const { insightsList, setInsightsList, insightsAdvice } = useInsights();
   
   // context
   const { loading, setLoading } = useContext(LoadingContext);


   // modal advice
   const modalAdvice: iModal = 
      insightsAdvice.display ? insightsAdvice :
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


   // category select change - check
   useEffect(() => {
      let insights: AIInsightResponseDTO[];
      setCurrentIndex(0);
      
      if (categoryButton === 'anomalies') {
         insights = insightsList.filter(s => s.insight_category == 'anomalies');
         setInsightsFilteredList(insights.length > 0 ? insights : [insightsEmpty]);
      };

      if (categoryButton === 'patterns') {
         insights = insightsList.filter(s => s.insight_category == 'patterns');
         setInsightsFilteredList(insights.length > 0 ? insights : [insightsEmpty]);
      };

      if (categoryButton === 'tips') {
         insights = insightsList.filter(s => s.insight_category == 'tips');
         setInsightsFilteredList(insights.length > 0 ? insights : [insightsEmpty]);
      };
   }, [categoryButton, setCategoryButton, insightsList]);


   // prev simulation
   const goPrev = () => {
      if(insightsFilteredList.length > 0 && currentIndex > 0) setCurrentIndex(prev => prev - 1);
   };


   // next simulation
   const goNext = () => {
      if(insightsFilteredList.length > 0 && currentIndex < insightsFilteredList.length - 1) setCurrentIndex(prev => prev + 1);
   };


   // delete insight confirmation
   const deleteConfirm = (id: string) => {
      setModal({
         title: 'Espere ❕', 
         msg: `Tem certeza que deseja \n deletar o insight ?`, 
         bttClose: 'Voltar', bttEvent: 'Tenho certeza', 
         display: true,
         onClose: closeModal,
         modalEvent: () => deleteInsight(id)
      });
   };

   // delete insight
   const deleteInsight = async (id: string) => {
      setLoading(true);

      try{
         const response = await aiInsightsService.deleteAiInsightService(id);
         if(!response.success) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Insight deletado com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(async () => {
            closeModal();
            setCurrentIndex(0);
            setCategoryButton('anomalies');
            setInsightsList((prev) => prev.filter(i => i.id !== id));
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at delete insights: ', error);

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


   // category type - check
   const categoryCheck = (category: Insight_category): string => {
      if (category == 'anomalies') return 'Anomalias';
      if (category == 'patterns') return 'Padrões';
      if (category == 'tips') return 'Dicas';
      else return '';
   };


   // consume type - check
   const consumeTypeCheck = (consumeType: Consume_type): string => {
      if (consumeType == 'energy') return 'energia';
      if (consumeType == 'water') return 'água';
      if (consumeType == 'gas') return 'gás';
      else return '';
   };


   //// jsx

   
   return (
      <div className='container' data-testid='insights'>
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
               <div className={ styles.insights_header }>
                  <span className={ `${styles.symbol} material-symbols-outlined` }>
                     globe
                  </span>

                  <div className={ styles.title }>
                     <h1>Insights de sustentabilidade</h1>
                     <p>Acompanhe anomalias, padrões e dicas de consumo para sustentabilidade</p>
                  </div>

                  { loading ? (
                     <Loading />
                  ) : (
                     <button type='button' onClick={ () => navigate('/insights/criacao') }>
                        <span className="material-symbols-outlined">add</span>
                        Criar insight
                     </button>
                  ) }
               </div>  

               <div className={ styles.options }>
                  <button 
                     onClick={ () => setCategoryButton('anomalies') }
                     className={ categoryButton == 'anomalies' ? styles.active : '' }
                  >
                     <span className="material-symbols-outlined">warning</span>
                     Anomalias
                  </button>

                  <button 
                     onClick={ () => setCategoryButton('patterns') }
                     className={ categoryButton == 'patterns' ? styles.active : '' }
                  >
                     <span className="material-symbols-outlined">pattern</span>
                     Padrões
                  </button>

                  <button 
                     onClick={ () => setCategoryButton('tips') }
                     className={ categoryButton == 'tips' ? styles.active : '' }
                  >
                     <span className="material-symbols-outlined">lightbulb_2</span>
                     Dicas
                  </button>
               </div>

               <div className={ styles.insights_container }>
                  <div className={ styles.insights }>
                     { insightsFilteredList.length > 1 && (
                        <button type='button' onClick={ goPrev } data-testid='prev_btt'>
                           <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Anterior">
                              arrow_circle_left
                           </span>
                        </button>
                     ) }

                     { insightsFilteredList[currentIndex].id == '' ? (
                        <h1 className={ styles.no_navigate }>Nenhum insight registrado na categoria: { categoryCheck(categoryButton) }</h1>
                     ) : (
                        <h1 className={ insightsFilteredList.length == 1 ? `${styles.no_navigate}` : ''  }>
                           { categoryCheck(categoryButton) } no consumo de { consumeTypeCheck(insightsFilteredList[currentIndex].consume_type) }
                        </h1>
                     ) }

                     { insightsFilteredList.length > 1 && (
                        <button type='button' onClick={ goNext } data-testid='next_btt'>
                           <span className="tooltip tooltip_btt material-symbols-outlined" data-tooltip="Próximo">
                              arrow_circle_right
                           </span>
                        </button>
                     ) }
                  </div>

                  <div className={ styles.feedback }>
                     <p>{ insightsFilteredList[currentIndex].ai_response }</p>
                  </div>
                  
                  { loading ? (
                     <Loading />
                  ) : insightsFilteredList[currentIndex].id !== "" && (
                     <button type='button' className={ styles.delete_btt } onClick={ () => deleteConfirm(insightsFilteredList[currentIndex].id) }>
                        <span className="material-symbols-outlined">delete</span>
                        Excluir
                     </button>
                  ) }
               </div>
            </div>
         </div>
      </div>
   );
};

export default Insights;