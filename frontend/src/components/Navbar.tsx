
// import css
import styles from '@styles/components/Navbar.module.css';

// import images
import handshake_img from '@images/utils/handshake.png';
import logo_img from '@images/logo/logo_economizaMais.jpg';

// import interfaces
import type { iModalConfig } from '@interfeces/frontend/Modal.interface';

// import services
import { userService } from '@services/User.service';

// import hooks
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// import components
import Modal from '@components/Modal';



// navbar
const Navbar = () => {
   //// variables
   const [ modal_display, setModal_display ] = useState<boolean>(false);
   const [ modal_title, setModal_title ] = useState<string>('');
   const [ modal_msg, setModal_msg ] = useState<string>('');
   const [ modal_btt, setmodal_btt ] = useState<boolean | string>(false);
   const [ modal_btt_2, setModal_btt_2 ] = useState<boolean | string>(false);
   const [ userName, setUserName ] = useState<string>('');
   const location = useLocation();
   const navigate = useNavigate();


   //// functions


   // modal config
   const modal_config = ({ title, msg, btt1, btt2, display }: iModalConfig) => {
      setModal_title(title ?? '');
      setModal_msg(msg ?? '');
      setmodal_btt(btt1 ?? false);
      setModal_btt_2(btt2 ?? false);
      setModal_display(display ?? false);
   };   

   // close modal
   const closeModal = () =>{
      modal_config({
         title: '', msg: '', btt1: false, 
         btt2: false, display: false
      });
   };

   // get user
   useEffect(() => {
      const getUser = async () => {
         try{
            const response = await userService.getUser();
            if(!response){
               console.error('⚠️ Unexpected return from API:', response);
            }
   
            setUserName(response.name);
         }
         catch(error){
            console.error('❌ Error at get user: ', error);
         }
      };
      getUser();
   }, []);


   //// jsx


   return (
      <div className={ styles.nav_container }>
         { /* modal */ }
         <Modal 
            title={ modal_title }
            msg={ modal_msg }
            btt1={ modal_btt }
            btt2={ modal_btt_2 }
            display={ modal_display }
            onClose={ closeModal }
         />     

         <div className={ styles.logo }>
            <img src={ logo_img } alt="logo" />
         </div>
         
         <button 
            className={ location.pathname === '/usuario' ? `${styles.nav_account} ${styles.selected}` : styles.nav_account }
            onClick={ () => navigate('/usuario') }   
         >
            <img src={ handshake_img } alt="user_img" />

            <h2>
               { userName.length > 18 ? `Olá, ${ userName }...` : `Olá, ${ userName }` }
            </h2>            
         </button>
      </div>
   );
};

export default Navbar;