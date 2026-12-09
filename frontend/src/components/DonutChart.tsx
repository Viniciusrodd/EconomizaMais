
// import styles
import styles from '@styles/components/DonutChart.module.css';

// import hooks
import type React from 'react';

// utils
type DonutChartProps = {
   percent: number;
   summary?: {
      average?: number;
      visualPercent: number;
   };
};


// donut chart 
const DonutChart: React.FC<DonutChartProps> = ({ percent, summary }) => {
   const safePercent = Math.min(Math.max(percent, 0), 100);

   // style set
   const dynamic_style: React.CSSProperties = {
      background: `conic-gradient(
         var(--sidebar) 0% ${ summary?.visualPercent ? summary?.visualPercent : safePercent }%,
         var(--background) ${ summary?.visualPercent ? summary?.visualPercent : safePercent }% 100%
      )`
   };


   return (
      <div className={ styles.donut } style={ dynamic_style }>
         { summary?.average ? (
            <div className={ styles.donut_hole }>
               { summary?.average }
            </div>
         ) : (
            <div className={ styles.donut_hole }>
               { safePercent }%
            </div>
         ) }
      </div>
   );
};

export default DonutChart;