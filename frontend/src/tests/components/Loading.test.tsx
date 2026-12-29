
// imports
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

// import components
import Loading from '@components/Loading';


// tests
describe('Loading tests', () => {

   // show loading
   it('should display loading', () => {
      render(<Loading />);

      expect(screen.getByTestId('loading_container')).toBeVisible();
      expect(screen.getByTestId('loading_container')).toContainAnyByAltText('loading_png');
   });

});