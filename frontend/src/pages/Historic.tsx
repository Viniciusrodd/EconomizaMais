
// imports
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/Historic.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';

// import services
import { exportHistoryService } from '@services/ExportHistory.service';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import hooks
import useUserData from '@hooks/historic/useUserData';
import useTariffs from '@hooks/tariffs/useTariffs';
import useMonthConsumptions from '@hooks/dashboard/useMonthConsumptions';



const Historic = () => {
   // variables
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const navigate = useNavigate();


   // contexts
   const { loading, setLoading } = useContext(LoadingContext);


   // hooks
   const { user, userAdvice } = useUserData();
   const { tariffs, tariffsAdvice } = useTariffs();
   const { monthConsList, monthConsAdvice } = useMonthConsumptions();


   // modal advice
   const modalAdvice: iModal =
      userAdvice.display ? userAdvice : 
      tariffsAdvice.display ? tariffsAdvice : 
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


   // download handler
   const downloadHandler = async () => {
      setLoading(true);

      try{
         // create
         const pdfCreation = await exportHistoryService.createHistoryService();
         if (!pdfCreation.success || !pdfCreation.data) throw new Error('❌ Erro ao criar o PDF');
         
         // get
         const history = await exportHistoryService.getHistoricService();
         if (!history.success || !history.data) throw new Error('❌ Erro ao buscar histórico');

         // download
         await exportHistoryService.downloadPdfService(history.data.id);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Download de histórico feito`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         setTimeout(() => {
            closeModal();
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at download flow: ', error);
         
         setLoading(false);
         setModal({
            title: 'Erro ❌', 
            msg: error !== undefined ? `${ error }` : 'Erro ao gerar PDF do histórico. \n Por favor, tente mais tarde...', 
            bttClose: 'Tentar novamente', bttEvent: false, 
            display: true,
            onClose: closeModal
         });
      }
   };


   //// jsx


   return (
      <div className='container' data-testid="historic">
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
                  <div className={ styles.historic_header }>
                     <span className={ `${styles.symbol} material-symbols-outlined` }>
                        history
                     </span>

                     <div className={ styles.title }>
                        <h1>Histórico de Dados</h1>
                        <p>Gerencie, visualize e baixe os dados contidos no seu histórico</p>
                     </div>

                     { loading ? (
                        <Loading />
                     ) : (
                        <button type='button' onClick={ downloadHandler } data-testid="download_btt">
                           <span className="material-symbols-outlined">add</span>
                           Baixar histórico
                        </button>
                     ) }
                  </div>  

                  <div className={ styles.historic_container }>
                     <div className={ styles.cards }>
                        <div className={ styles.cards_header }>
                           <span className="material-symbols-outlined">account_circle</span>
                           <div className={ styles.title_container }>
                              <h1>Dados do usuário</h1>
                              <p>Perfil, configurações e dados da conta cadastrada</p>
                           </div>
                        </div>

                        <div className={ styles.cards_data }>
                           <p><strong>Usuário:</strong> { user.name }</p>
                           <p><strong>Criado em:</strong> { new Date(user.created_at).toLocaleDateString('pt-BR') }</p>
                           <p><strong>Última atualização:</strong> { new Date(user.updated_at).toLocaleDateString('pt-BR') }</p>
                        </div>

                        <button type='button' onClick={ () => navigate('/usuario') }>
                           Conferir dados
                        </button>
                     </div>

                     <div className={ styles.cards }>
                        <div className={ styles.cards_header }>
                           <span className="material-symbols-outlined">receipt_long</span>
                           <div className={ styles.title_container }>
                              <h1>Tarifas Configuradas</h1>
                              <p>Valores cadastrados para energia, água e gás</p>
                           </div>
                        </div>

                        <div className={ styles.cards_data }>
                           <p><strong>Energia:</strong> R$ { tariffs.energy_tariff.toFixed(2) } /Kwh</p>
                           <p><strong>Água:</strong> R$ { tariffs.water_tariff.toFixed(2) } /m3</p>
                           <p><strong>Gás:</strong> R$ { tariffs.gas_tariff.toFixed(2) } /m3</p>
                        </div>

                        <button type='button' onClick={ () => navigate('/tarifas') }>
                           Conferir tarifas
                        </button>
                     </div>

                     <div className={ styles.cards }>
                        <div className={ styles.cards_header }>
                           <span className="material-symbols-outlined">calendar_month</span>
                           <div className={ styles.title_container }>
                              <h1>Meses de Consumo</h1>
                              <p>Histórico detalhado de leituras e faturamentos</p>
                           </div>
                        </div>

                        <div className={ styles.cards_data }>
                           <p><strong>Total:</strong> { monthConsList.length } meses registrados</p>
                           <p><strong>Último mês registrado:</strong> { monthConsList[monthConsList.length - 1].month }/{ monthConsList[monthConsList.length - 1].year }</p>
                        </div>

                        <button type='button' onClick={ () => navigate('/consumosMensais') }>
                           Conferir consumo
                        </button>
                     </div>
                  </div>
               </div>
         </div>
      </div>
   );
};

export default Historic;