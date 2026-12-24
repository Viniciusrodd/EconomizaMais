
// imports
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// import css
import styles from '@styles/pages/tariffs/Tariffs.module.css';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import hooks
import useTariffs from '@hooks/tariffs/useTariffs';



// tariffs
const Tariffs = () => {
   // variables
   const [ modal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const navigate = useNavigate();

   // contexts
   const { loading } = useContext(LoadingContext);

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


   //// jsx


   return (
      <div className='container'>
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
               <div className={ styles.tariffs_header }>
                  <span className={ `${styles.symbol} material-symbols-outlined` }>
                     receipt_long
                  </span>

                  <div className={ styles.title }>
                     <h1>Tarifas de Consumo</h1>
                     <p>Gerencie e visualize suas tarifas de consumo</p>
                  </div>

                  { loading ? (
                     <Loading />
                  ) : (
                     <button type='button' onClick={ () => navigate('/tarifas/edicao') }>
                        <span className="material-symbols-outlined">edit_square</span>
                        Editar tarifas
                     </button>
                  ) }
               </div> 

               <div className={ styles.tariffs_container }>
                  <div className={ `${styles.cards} ${styles.cards_energy}` }>
                     <div className={ styles.cards_header }>
                        <span className={`material-symbols-outlined ${ styles.energy }`}>bolt</span>
                        <div className={ styles.title_container }>
                           <h1>Tarifa de Energia</h1>
                           <p>Preços regulados cobrados pelo consumo de eletricidade (R$/kWh), calculados e aprovados no Brasil pela ANEEL para cobrir geração, transporte, encargos e operação das distribuidoras.</p>
                        </div>
                     </div>

                     <div className={ `${styles.cards_data} ${styles.cards_data_energy}` }>
                        <h1>R$ { tariffs.energy_tariff.toFixed(2) } /Kwh</h1>
                        <p><strong>Última atualização:</strong> { new Date(tariffs.updated_at).toLocaleDateString('pt-BR') }</p>
                     </div>
                  </div>

                  <div className={ `${styles.cards} ${styles.cards_water}` }>
                     <div className={ styles.cards_header }>
                        <span className={`material-symbols-outlined ${ styles.water }`}>water_drop</span>
                        <div className={ styles.title_container }>
                           <h1>Tarifa de Água</h1>
                           <p>Valores cobrados pelas concessionárias ou prestadoras de saneamento para custear a operação, a manutenção, os investimentos e a expansão dos serviços de abastecimento de água e esgoto (com reajustes aprovados por agências reguladoras)</p>
                        </div>
                     </div>

                     <div className={ `${styles.cards_data} ${styles.cards_data_water}` }>
                        <h1>R$ { tariffs.water_tariff.toFixed(2) } /m3</h1>
                        <p><strong>Última atualização:</strong> { new Date(tariffs.updated_at).toLocaleDateString('pt-BR') }</p>
                     </div>
                  </div>

                  <div className={ `${styles.cards} ${styles.cards_gas}` }>
                     <div className={ styles.cards_header }>
                        <span className={`material-symbols-outlined ${ styles.gas }`}>propane_tank</span>
                        <div className={ styles.title_container }>
                           <h1>Tarifa de Gás</h1>
                           <p>Valores regulados cobrados pelo fornecimento de gás (em especial o gás canalizado, medido em m³), reunindo o custo do combustível, transporte, distribuição e tributos.</p>
                        </div>
                     </div>

                     <div className={ `${styles.cards_data} ${styles.cards_data_gas}` }>
                        <h1>R$ { tariffs.gas_tariff.toFixed(2) } /m3</h1>
                        <p><strong>Última atualização:</strong> { new Date(tariffs.updated_at).toLocaleDateString('pt-BR') }</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Tariffs;