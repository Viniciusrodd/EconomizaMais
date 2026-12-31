
// imports
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

// import components
import MonthlyResume from '@components/MonthlyResume';


// tests
describe('Monthly resume tests', () => {
  
   // show display
   test('should display Monthly resume', () => {
      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ 0 }
            getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: 0}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('display')).toBeVisible();
   });


   // prev button
   test('should go to previous monthly resume', () => {
      const defaultIndex = 1;
      const consumptions = ['energia', 'água', 'gás'];

      const Wrapper = () => {
         const [ currentIndex, setCurrentIndex ] = React.useState<number>(defaultIndex);

         return (
            <MonthlyResume 
               goPrev={ () => setCurrentIndex(prev => prev - 1) }
               goNext={ 0 }
               currentIndex={ currentIndex }
               getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: 0}) }
               visualPercent={ () => 0 }
            />
         );
      };

      render(<Wrapper />);
      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(consumptions[defaultIndex]);

      fireEvent.click(screen.getByTestId('prev_btt'));
      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(consumptions[defaultIndex - 1]);      
   });


   // next button
   test('should go to next monthly resume', () => {
      const defaultIndex = 0;
      const consumptions = ['energia', 'água', 'gás'];

      const Wrapper = () => {
         const [ currentIndex, setCurrentIndex ] = React.useState<number>(defaultIndex);

         return (
            <MonthlyResume 
               goPrev={ 0 }
               goNext={ () => setCurrentIndex(prev => prev + 1) }
               currentIndex={ currentIndex }
               getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: 0}) }
               visualPercent={ () => 0 }
            />
         );
      };

      render(<Wrapper />);
      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(consumptions[defaultIndex]);

      fireEvent.click(screen.getByTestId('next_btt'));
      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(consumptions[defaultIndex + 1]);      
   });


   // show monthly resume title (energy)
   test('should display energy monthly resume title', () => {
      const defaultIndex = 0;
      const consumptions = ['energia', 'água', 'gás', ''];

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ defaultIndex }
            getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: 0}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(
         `Resumos dos meses de consumo de ${consumptions[defaultIndex]}`
      );
   });


   // show monthly resume title (water)
   test('should display water monthly resume title', () => {
      const defaultIndex = 1;
      const consumptions = ['energia', 'água', 'gás', ''];

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ defaultIndex }
            getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: 0}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(
         `Resumos dos meses de consumo de ${consumptions[defaultIndex]}`
      );
   });


   // show monthly resume title (gas)
   test('should display gas monthly resume title', () => {
      const defaultIndex = 2;
      const consumptions = ['energia', 'água', 'gás', ''];

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ defaultIndex }
            getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: 0}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(
         `Resumos dos meses de consumo de ${consumptions[defaultIndex]}`
      );
   });


   // show monthly resume title (none)
   test('should display none monthly resume title', () => {
      const defaultIndex = 3;

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ defaultIndex }
            getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: 0}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('monthly_resume_title')).toHaveTextContent(
         `Resumos dos meses de consumo de`
      );
   });


   // average consume
   test('should display average consume of energy', () => {
      const defaultValue = 5;
      const average_consume = `Média de consumo: ${defaultValue} Kwh`;

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ 0 }
            getSummary={ () => ({average_consume: defaultValue, highest_consume_month: "", variation_last_month: 0}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('average_consume')).toHaveTextContent(average_consume);
   });


   // variation last month (dissatisfied)
   test('should display the energy variation of last month (dissatisfied)', () => {
      const defaultValue = 5;
      const variation_last_month = `Variação do mês passado: ${defaultValue} Kwh`;

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ 0 }
            getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: defaultValue}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('dissatisfied')).toHaveTextContent('sentiment_dissatisfied');
      expect(screen.getByTestId('variation_last_month')).toHaveTextContent(variation_last_month);
   });


   // variation last month (very satisfied)
   test('should display the energy variation of last month (very satisfied)', () => {
      const defaultValue = -5;
      const variation_last_month = `Variação do mês passado: ${defaultValue} Kwh`;

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ 0 }
            getSummary={ () => ({average_consume: 0, highest_consume_month: "", variation_last_month: defaultValue}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('satisfied')).toHaveTextContent('sentiment_very_satisfied');
      expect(screen.getByTestId('variation_last_month')).toHaveTextContent(variation_last_month);
   });


   // highest consume month
   test('should display the highest consume month', () => {
      const defaultValue = '2026 - 01';
      const highest_consume_month = `Mês de consumo mais alto: ${defaultValue}`;

      render(
         <MonthlyResume 
            goPrev={ 0 }
            goNext={ 0 }
            currentIndex={ 0 }
            getSummary={ () => ({average_consume: 0, highest_consume_month: defaultValue, variation_last_month: 0}) }
            visualPercent={ () => 0 }
         />
      );

      expect(screen.getByTestId('highest_consume_month')).toHaveTextContent(highest_consume_month);
   });

});