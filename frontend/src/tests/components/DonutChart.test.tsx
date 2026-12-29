
// imports
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

// import components
import DonutChart from '@components/DonutChart';


// tests
describe('DonutChart tests', () => {

   // show display
   it('should display donutChart', () => {
      render(
         <DonutChart 
            percent={ 0 }
         />
      );

      expect(screen.getByTestId('donut')).toBeVisible();
   });


   // show donut with average
   it('should display donutChart with summary average', () => {
      const average = 55;

      render(
         <DonutChart 
            percent={ 0 }
            summary={{ visualPercent: 0, average }}
         />
      );

      expect(screen.getByTestId('donut_hole_average')).toContainAnyByText(average);
   });


   // show donut with visualPercent
   it('should use visualPercent in gradient when provided', () => {
      const visualPercent = 80;

      render(
         <DonutChart
            percent={ 0 }
            summary={{ average: 0, visualPercent }}
         />
      );

      expect(screen.getByTestId('donut').style.background).toContain(`${visualPercent}%`);
   });


   // show donut with safePercent
   it('should display donutChart with safe percent', () => {
      const safePercent = 15;

      render(
         <DonutChart 
            percent={ safePercent }
         />
      );

      expect(screen.getByTestId('donut_hole_safePercent')).toHaveTextContent(`${safePercent}%`);
   });


   // clamp percent > 100
   it('should clamp percent above 100 to 100%', () => {
      render(
         <DonutChart 
            percent={150} 
         />
      );
   
      expect(screen.getByTestId('donut_hole_safePercent')).toHaveTextContent('100%');
   });


   // clamp percent < 0
   it('should clamp negative percent to 0%', () => {
      render(
         <DonutChart 
            percent={-20} 
         />   
      );

      expect(screen.getByTestId('donut_hole_safePercent')).toHaveTextContent('0%');
   });

});