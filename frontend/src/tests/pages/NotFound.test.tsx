
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';

// import page
import NotFound from '@pages/NotFound';


// utils
const navigateMock = vi.fn();


// react router dom - mocks
vi.mock('react-router-dom', () => ({
   useNavigate: () => navigateMock,
}));


// tests
describe('NotFound tests', () => {

   // show display
   test('should display the not found page', () => {
      render(<NotFound />);

      expect(screen.getByTestId('notFound')).toBeVisible();
   });


   // dashboard redirect
   test('should redirect to "/" at button click', () => {
      render(<NotFound />);
      fireEvent.click(screen.getByRole('button'));

      expect(navigateMock).toHaveBeenCalledTimes(1);
      expect(navigateMock).toHaveBeenCalledWith('/');
   });

});