// imports
import type React from 'react';

// import styles
import styles from '@styles/components/TotalUsage.module.css';

// import interfaces
import type { iTotalUsage } from '@interfeces/frontend/TotalUsage.interface';


const TotalUsage: React.FC<iTotalUsage> = ({ energy, water, gas }) => {
   // energy visual percent
   const energyVisualPercent = () => {
      if(energy === 0) return 0;
      else if(energy < 50) return 25;
      else if(energy < 150) return 55;
      else if(energy < 350) return 60;
      else return 64; // 69% must be the width limit in container
   }

   // water visual percent
   const waterVisualPercent = () => {
      if(water === 0) return 0;
      else if(water < 50) return 25;
      else if(water < 150) return 55;
      else if(water < 300) return 60;
      else return 64;
   }

   // gas visual percent
   const gasVisualPercent = () => {
      if(gas === 0) return 0;
      else if(gas < 50) return 25;
      else if(gas < 150) return 55;
      else if(gas < 300) return 60;
      else return 64;
   }


   return (
      <div className={ styles.data_container }>
         <h1 className={ styles.title }>Consumo total</h1>

         <div className={ styles.data }>
            <div className={ `${styles.usage} ${styles.energy}` }>
               <p>Energia.</p>
               <div 
                  className={ `${styles.bar} ${styles.energy_bar}` }
                  style={{ width: `${energyVisualPercent()}%` }}
               ></div>
               <p>{ energy.toFixed(2) } Kwh</p>
            </div>

            <div className={ `${styles.usage} ${styles.water}` }>
               <p>Água.</p>
               <div 
                  className={ `${styles.bar} ${styles.water_bar}` }
                  style={{ width: `${waterVisualPercent()}%` }}
               ></div>
               <p>{ water.toFixed(2) } m3</p>
            </div>

            <div className={ `${styles.usage} ${styles.gas}` }>
               <p>Gás.</p>
               <div 
                  className={ `${styles.bar} ${styles.gas_bar}` }
                  style={{ width: `${gasVisualPercent()}%` }}
               ></div>
               <p>{ gas.toFixed(2) } m3</p>
            </div>
         </div>
      </div>
   );
};

export default TotalUsage;