
// imports
import { useState, useContext } from 'react';

// import css
import styles from '@styles/pages/UserData.module.css';

// import images
import profile_img from '@images/utils/user_profile.png';

// import components
import Navbar from '@components/Navbar';
import Sidebar from '@components/Sidebar';
import Modal from '@components/Modal';
import Loading from '@components/Loading';

// import interfaces
import type { iModal } from '@interfeces/frontend/Modal.interface';
import type { UpdateUserDTO } from '@DTOs/User.dtos';

// import services
import { userService } from '@services/User.service';

// import context
import { LoadingContext } from '@contexts/Loading/Loading.context';
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';



// user data
const UserData = () => {
   // variables
   const [ modal, setModal ] = useState<iModal>({
      title: "", msg: "", bttClose: false, bttEvent: false, display: false,
      modalEvent: () => {}, onClose: () => {}
   });
   const [ name, setName ] = useState<string>('');
   const [ residence_name, setResidence_name ] = useState<string>('');
   const [ number_of_residents, setNumber_of_residents ] = useState<number>(0);

   // contexts
   const { loading, setLoading } = useContext(LoadingContext);
   const { setStatus, authUser, setAuthUser } = useContext(AuthUserContext);


   // close modal
   const closeModal = () =>{
      setModal({
         title: "", msg: "", bttClose: false, bttEvent: false, display: false,
         modalEvent: () => {}, onClose: () => {}
      });
   };


   // edit user
   const editUser = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setLoading(true);

      const data: UpdateUserDTO = {};
      if(name) { data.name = name }
      if(residence_name) { data.residence_name = residence_name }
      if(number_of_residents) { data.number_of_residents = number_of_residents }

      try{
         const response = await userService.updateUser(data);
         if(!response.success || !response.data) throw new Error(response.errorMessage);
         
         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Usuário atualizado com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });

         // refresh user data
         setAuthUser(response.data);

         setTimeout(() => {
            closeModal();
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at update user: ', error);
         setLoading(false);

         setModal({
            title: 'Espere ❕', 
            msg: `${error}`, 
            bttClose: 'Tentar novamente', bttEvent: false, 
            display: true,
            onClose: closeModal
         });
      }
   };

   
   // delete user confirmation
   const deleteConfirm = () => {
      setModal({
         title: 'Espere ❕', 
         msg: `Tem certeza que deseja \n deletar o usuário ?`, 
         bttClose: 'Voltar', bttEvent: 'Tenho certeza', 
         display: true,
         onClose: closeModal,
         modalEvent: deleteUser
      });
   };


   // delete user
   const deleteUser = async () => {
      setLoading(true);

      try{
         const response = await userService.deleteUser();
         if(!response.success || !response.data) throw new Error(response.errorMessage);

         setLoading(false);
         setModal({
            title: 'Sucesso ✔️', 
            msg: `Usuário deletado com sucesso`, 
            bttClose: false, bttEvent: false, 
            display: true,
            onClose: () => {}
         });
         
         // refresh user data
         setTimeout(() => {
            closeModal();
            setAuthUser({ id: '', name: '', number_of_residents: 0, residence_name: '' });
            setStatus('unauthenticated');
         }, 4000);
      }
      catch(error){
         console.error('❌ Error at delete user data: ', error);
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
      <div className='container' data-testid="userData">
         { /* modal */ }
         <Modal 
            title={ modal.title }
            msg={ modal.msg }
            bttClose={ modal.bttClose }
            bttEvent={ modal.bttEvent }
            display={ modal.display }
            onClose={ modal.onClose }
            modalEvent={ modal.modalEvent }
         />                     
         
         {/* navbar */}
         <Navbar />

         <div className='homepage'>
            {/* sidebar */}
            <Sidebar />
            
            <div className={ styles.data_container }>
               <div className={ styles.profile }>
                  <img src={ profile_img } alt="profile_img" />
               </div>

               <form
                  data-testid="form"
                  onSubmit={ editUser }
                  method='post'
                  className={ styles.container }
               >
                  <h1 className={ styles.title }>Seus dados pessoais</h1>

                  <label htmlFor="name">Nome de usuário:</label>
                  <input 
                     type="text" name="name" 
                     placeholder={ authUser.name }
                     autoComplete='off'
                     onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value) }
                  />

                  <label htmlFor="residence_name">Nome de residência:</label>
                  <input 
                     type="text" name="residence_name"
                     placeholder={ authUser.residence_name } 
                     autoComplete='off' 
                     onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setResidence_name(e.target.value) } 
                  />
                  
                  <label htmlFor="number_of_residents">Número de residentes:</label>
                  <input 
                     type="number" name="number_of_residents" 
                     placeholder={ `${authUser.number_of_residents}` }                         
                     autoComplete='off'
                     onChange={ (e: React.ChangeEvent<HTMLInputElement>) => setNumber_of_residents(Number(e.target.value)) } 
                  />

                  { loading ? (
                     <Loading />
                  ) : (
                     <div className={ styles.buttons }>
                        <button data-testid="deleteBtt" type='button' className={ `${styles.edit_btt} ${styles.delete}` } onClick={ deleteConfirm }>
                           <span className="material-symbols-outlined">delete</span>
                           Deletar
                        </button>

                        <button type='submit' className={ `${styles.edit_btt} ${styles.edit}` }>
                           <span className="material-symbols-outlined">edit_square</span>
                           Editar
                        </button>
                     </div>
                  ) }
               </form>
            </div>
         </div>
      </div>
   );
};

export default UserData;