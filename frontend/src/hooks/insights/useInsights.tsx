
// imports
import { useState, useEffect } from 'react';

// import interfaces
import type { AIInsightResponseDTO } from '@DTOs/aiInsights.dtos';
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { iApiResponse } from '@interfeces/ApiResponse.interface';

// import services
import { aiInsightsService } from '@services/AiInsights.service';


const useInsights = () => {
   // hook states
   const [ insightsAdvice, setInsightsAdvice ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const insightsEmpty: AIInsightResponseDTO = {
      id: '', input_summary: '', ai_response: '', 
      insight_category: 'anomalies',  consume_type: 'energy', created_at: new Date()
   };
   const [ insightsList, setInsightsList ] = useState<AIInsightResponseDTO[]>([insightsEmpty]);


   // close modal
   const closeModal = () => {
      setInsightsAdvice({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });
   };


   // check insights - get
   useEffect(() => {
      const getInsights = async () => {
         try{
            const response: iApiResponse<AIInsightResponseDTO[]> = await aiInsightsService.getAiInsightsService();
            if (!response.success || !response.data) throw new Error(response.errorMessage);
            if (response.data.length == 0) return;

            if (response.data.length > 0) setInsightsList(response.data);
         }
         catch(error){
            console.error('❌ Error at check insights: ', error);

            setInsightsAdvice({
               title: 'Espere ❕', 
               msg: `${error}`, 
               bttClose: 'Tentar novamente', bttEvent: false, 
               display: true,
               onClose: closeModal
            });
         }
      };
      getInsights();
   }, []);
   
   
   return { insightsList, setInsightsList, insightsAdvice };
};

export default useInsights;