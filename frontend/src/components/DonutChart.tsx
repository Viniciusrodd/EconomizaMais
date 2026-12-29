
// import styles
import styles from '@styles/components/DonutChart.module.css';

// import hooks
import type React from 'react';

// import interfaces
import type { iDonutChartProps } from '@interfeces/frontend/DonutChart.interface';


// donut chart 
const DonutChart: React.FC<iDonutChartProps> = ({ percent, summary }) => {
   const safePercent = Math.min(Math.max(percent, 0), 100);

   // style set
   const dynamic_style: React.CSSProperties = {
      background: `conic-gradient(
         var(--sidebar) 0% ${ summary?.visualPercent ? summary?.visualPercent : safePercent }%,
         var(--background) ${ summary?.visualPercent ? summary?.visualPercent : safePercent }% 100%
      )`
   };


   return (
      <div className={ styles.donut } style={ dynamic_style } data-testid="donut">
         { summary?.average ? (
            <div className={ styles.donut_hole } data-testid="donut_hole_average">
               { summary?.average }
            </div>
         ) : (
            <div className={ styles.donut_hole } data-testid="donut_hole_safePercent">
               { safePercent }%
            </div>
         ) }
      </div>
   );
};

export default DonutChart;