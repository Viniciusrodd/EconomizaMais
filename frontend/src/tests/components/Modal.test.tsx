
// imports
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

// import components
import Modal from '@components/Modal';

// import css
import styles from '@styles/components/Modal.module.css';


// tests
describe('Modal tests', () => {

   // show display
   it('should display modal', () => {
      render(
         <Modal  
            title="" msg=""
            bttClose={ false } bttEvent={ false } display={ true }              
            onClose={ () => {} } modalEvent={ () => {} }
         />
      );

      expect(screen.getByTestId('display')).toHaveClass(styles.modal);
   });


   // hidden display
   it('should hidden modal', () => {
      render(
         <Modal  
            title="" msg=""
            bttClose={ false } bttEvent={ false } display={ false }              
            onClose={ () => {} } modalEvent={ () => {} }
         />
      );

      expect(screen.getByTestId('display')).toHaveClass(styles.hidden);
   });


   // title and message display
   it('should display title and message', () => {
      const title = "title";
      const message = "message"; 
      
      render(
         <Modal  
            title={ title } msg={ message }
            bttClose={ false } bttEvent={ false } display={ true }              
            onClose={ () => {} } modalEvent={ () => {} }
         />
      );

      expect(screen.getByText(title)).toHaveTextContent(title);
      expect(screen.getByText(message)).toHaveTextContent(message);
   });


   // close modal
   it('should close modal', () => {
      const bttClose = "close";

      const Wrapper = () => {
         const [ display, setDisplay ] = React.useState<boolean>(true);
         return (
            <Modal
               title="" msg=""
               bttClose={ bttClose } bttEvent={ false }
               display={ display }
               onClose={ () => setDisplay(false) }
               modalEvent={ () => {} }
            />
         );
      };
      
      render(<Wrapper />);
      expect(screen.getByTestId('display')).toHaveClass(styles.modal);

      fireEvent.click(screen.getByText(bttClose));
      expect(screen.getByTestId('display')).toHaveClass(styles.hidden);
   });


   // modal event
   it('should execute an modal event', () => {
      const defaultTitle = "title";
      const newTitle = 'new title';
      const bttEvent = "modify";

      const Wrapper = () => {
         const [ title, setTitle ] = React.useState<string>(defaultTitle);

         return (
            <Modal
               title={ title } msg=""
               bttClose={ false } bttEvent={ bttEvent }
               display={ true }
               onClose={ () => {} }
               modalEvent={ () => setTitle(newTitle) }
            />
         );
      };

      render(<Wrapper />);
      expect(screen.getByText(defaultTitle)).toHaveTextContent(defaultTitle);

      fireEvent.click(screen.getByText(bttEvent));
      expect(screen.getByText(newTitle)).toHaveTextContent(newTitle);
   });

});