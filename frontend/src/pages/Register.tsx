/* eslint-disable react-hooks/exhaustive-deps */

// imports
import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect, useContext } from 'react';

// import css
import styles from '@styles/pages/Register.module.css';

// import images
import desc_img from '@images/signin/desc_img.jpg';
import welcome_img from '@images/signin/signin.png';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { CreateUserDTO } from '@DTOs/User.dtos';

// import components
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import services
import { userService } from '@services/User.service';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';



const Register = () => {
   // variables
   const navigate = useNavigate();
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      onClose: () => {}, modalEvent: () => {}
   });
   const [ userData, setUserData ] = useState<CreateUserDTO>({ name: '', residence_name: '', number_of_residents: 0 });
   const [ redirect, setRedirect ] = useState<boolean>(false);

   // contexts
   const { loading, setLoading } = useContext(LoadingContext);
   const { setStatus, setAuthUser } = useContext(AuthUserContext);


   // close modal
   const closeModal = () => {
      setModal({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         onClose: () => {}, modalEvent: () => {}
      });

      setLoading(false);
   };


   // redirect
   useEffect(() => {
      if(redirect){
         const clearMessage = setTimeout(() =>{
            setModal({
               title: "", msg: "", bttClose: false, bttEvent: false, display: false,
               onClose: () => {}, modalEvent: () => {}
            });

            navigate('/');       
         }, 4000);

         return () =>{
            setLoading(false);
            clearTimeout(clearMessage);
         };
      }
   }, [redirect, navigate]);


   // sign in request
   const handleForm = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      try{
         const response = await userService.signIn(userData);
         if (!response.success || !response.data) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Registro feito com sucesso \n você será redirecionado...`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         // set auth user context
         setStatus('authenticated');
         setAuthUser(response.data);

         setRedirect(true);
      }
      catch(error){
         console.error('❌ Error at sign in: ', error);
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
      <div className={ styles.container } data-testid="register">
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

         <div className={ styles.desc_img }>
            <img src={ desc_img } alt="money_img" />

            <div className={ styles.desc_background }>
               <h1>ECONOMIZA+</h1>
               <p>
                  Bem-vindo(a) ao <strong>Economiza+</strong>, sua nova ferramenta para <strong>consumo consciente</strong> e <strong>economia doméstica!</strong> <br />
                  Aqui, você pode registrar e acompanhar o consumo de energia, água e gás da sua casa de forma 
                  simples e visual. 
               </p>
               <p>
                  Nosso objetivo é ajudar você a <strong>transformar pequenas mudanças em grandes resultados:</strong>menos desperdício,
                  mais economia e um impacto positivo no meio ambiente.
               </p>
               <p>
                  <strong>Registre-se agora e comece sua jornada rumo a um consumo mais consciente!</strong>
               </p>
            </div>
         </div>
      
         <form 
            data-testid="form"
            onSubmit={ handleForm }
            method='post' 
            className={ styles.data }
         >
            <img src={ welcome_img } alt="welcome_img" />

            <h1>Bem vindo/a</h1>

            <input 
               type="text" name="name" 
               placeholder='Nome'
               autoComplete='off' value={ userData.name } 
               onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUserData(prev => ({
                  ...prev,
                  name: e.target.value
               })) }
            />
            <input 
               type="text" name="residence_name" 
               placeholder='Nome de residência'
               autoComplete='off' value={ userData.residence_name } 
               onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUserData(prev => ({
                  ...prev,
                  residence_name: e.target.value
               })) } 
            />
            <input 
               type="number" name="number_of_residents" 
               placeholder='Número de residentes'
               autoComplete='off'
               onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setUserData(prev => ({
                  ...prev,
                  number_of_residents: Number(e.target.value)
               })) } 
            />

            { loading ? (
               <Loading />
            ) : (
               <button type='submit'>
                  CADASTRAR
               </button>
            ) }

            <p className='advice'>
               *Este sistema funciona localmente, <br /> é permitido apenas 1 usuário por máquina
            </p>
         </form>
      </div>
   );
};


export default Register;