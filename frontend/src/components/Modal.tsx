
// import css
import styles from '@styles/components/Modal.module.css';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';

// import hooks
import type React from 'react';



// modal
const Modal: React.FC<iModal> = ({ title, msg, bttClose, bttEvent, display, onClose, modalEvent }) => {
   return (
      <div className={ display ? styles.modal : styles.hidden } data-testid="display">
         <div className={ styles.modal_content }>
            <h2 className={styles.h2_modal }>
               { title }
            </h2>
            <p className={ styles.p_modal }>
               { msg }                
            </p>
            {
               bttClose && (
                  <button onClick={ onClose } type='button' className={ styles.close_modal_button }>
                     { bttClose }
                  </button>
               )
            }
            {
               bttEvent && (
                  <button onClick={ modalEvent } type='button' className={ styles.modal_button }>
                     { bttEvent }
                  </button>
               )
            }
         </div>
      </div>
   );
};

export default Modal;