
// import styles
import styles from '@styles/components/Loading.module.css';

// import images
import loading_img from '@images/utils/loading.png';


const Loading = () => {
   return (
      <div className={ styles.loading_container } data-testid="loading_container">
         <img 
            src={ loading_img } 
            alt="loading_png"
            className={ styles.loading_img }
         />
      </div>
   );
};

export default Loading;