
// imports
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

// import components
import TotalUsage from '@components/TotalUsage';

// import interfaces
import type { iTotalUsage } from '@interfeces/frontend/TotalUsage.interface';


// utils
const energyVisualPercent = (totalUsage: iTotalUsage) => {
   if(totalUsage.energy === 0) return 0;
   else if(totalUsage.energy < 50) return 25;
   else if(totalUsage.energy < 150) return 55;
   else if(totalUsage.energy < 350) return 60;
   else return 64;
}
const waterVisualPercent = (totalUsage: iTotalUsage) => {
   if(totalUsage.water === 0) return 0;
   else if(totalUsage.water < 50) return 25;
   else if(totalUsage.water < 150) return 55;
   else if(totalUsage.water < 300) return 60;
   else return 64;
}
const gasVisualPercent = (totalUsage: iTotalUsage) => {
   if(totalUsage.gas === 0) return 0;
   else if(totalUsage.gas < 50) return 25;
   else if(totalUsage.gas < 150) return 55;
   else if(totalUsage.gas < 300) return 60;
   else return 64;
}


// tests
describe('Total usage tests', () => {

   // show display
   test('should display total usage', () => {
      const totalUsage: iTotalUsage = { energy: 0, water: 0, gas: 0 };

      render(
         <TotalUsage 
            energy={ totalUsage.energy }
            water={ totalUsage.water }
            gas={ totalUsage.gas }
         />
      );

      expect(screen.getByTestId('display')).toBeVisible();
   });


   // low usage data
   test('should display low usage visual percent for all resources', () => {
      const totalUsage: iTotalUsage = { energy: 10, water: 10, gas: 10 };

      render(
         <TotalUsage 
            energy={ totalUsage.energy }
            water={ totalUsage.water }
            gas={ totalUsage.gas }
         />
      );

      expect(screen.getByTestId('energy_bar')).toHaveStyle(`width: ${energyVisualPercent(totalUsage)}%`);
      expect(screen.getByTestId('water_bar')).toHaveStyle(`width: ${waterVisualPercent(totalUsage)}%`);
      expect(screen.getByTestId('gas_bar')).toHaveStyle(`width: ${gasVisualPercent(totalUsage)}%`);
   });


   // max usage data
   test('should display max usage visual percent for all resources', () => {
      const totalUsage: iTotalUsage = { energy: 400, water: 400, gas: 400 };

      render(
         <TotalUsage 
            energy={ totalUsage.energy }
            water={ totalUsage.water }
            gas={ totalUsage.gas }
         />
      );

      expect(screen.getByTestId('energy_bar')).toHaveStyle(`width: ${energyVisualPercent(totalUsage)}%`);
      expect(screen.getByTestId('water_bar')).toHaveStyle(`width: ${waterVisualPercent(totalUsage)}%`);
      expect(screen.getByTestId('gas_bar')).toHaveStyle(`width: ${gasVisualPercent(totalUsage)}%`);
   });


   // energy data
   test('should display energy data with energy visual percent', () => {
      const totalUsage: iTotalUsage = { energy: 60, water: 60, gas: 60 };

      render(
         <TotalUsage 
            energy={ totalUsage.energy }
            water={ totalUsage.water }
            gas={ totalUsage.gas }
         />
      );

      expect(screen.getByTestId('energy_bar')).toHaveStyle(`width: ${energyVisualPercent(totalUsage)}%`);
      expect(screen.getByTestId('energy')).toHaveTextContent(`${totalUsage.energy.toFixed(2)} Kwh`);
   });


   // water data
   test('should display water data with water visual percent', () => {
      const totalUsage: iTotalUsage = { energy: 200, water: 200, gas: 200 };

      render(
         <TotalUsage 
            energy={ totalUsage.energy }
            water={ totalUsage.water }
            gas={ totalUsage.gas }
         />
      );

      expect(screen.getByTestId('water_bar')).toHaveStyle(`width: ${waterVisualPercent(totalUsage)}%`);
      expect(screen.getByTestId('water')).toHaveTextContent(`${totalUsage.water.toFixed(2)} m3`);
   });


   // gas data
   test('should display gas data with gas visual percent', () => {
      const totalUsage: iTotalUsage = { energy: 360, water: 360, gas: 360 };

      render(
         <TotalUsage 
            energy={ totalUsage.energy }
            water={ totalUsage.water }
            gas={ totalUsage.gas }
         />
      );

      expect(screen.getByTestId('gas_bar')).toHaveStyle(`width: ${gasVisualPercent(totalUsage)}%`);
      expect(screen.getByTestId('gas')).toHaveTextContent(`${totalUsage.gas.toFixed(2)} m3`);
   });

});