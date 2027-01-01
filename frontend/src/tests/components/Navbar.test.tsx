
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { useContext } from 'react';

// import components
import Navbar from '@components/Navbar';

// import contexts
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import interfaces
import type { iAuthUser } from '@interfeces/frontend/AuthUser.interface';


// utils
const navigateMock = vi.fn();
let pathname = '/';
let authUser: iAuthUser;
let loading = false;


// react router dom - mocks
vi.mock('react-router-dom', () => ({
   useLocation: () => ({ pathname }),
   useNavigate: () => navigateMock,
}));


// use context - mock
vi.mock('react', async () => {
   const actual = await vi.importActual<typeof import('react')>('react');
   return { ...actual, useContext: vi.fn() };
});
const mockedUseContext = vi.mocked(useContext);


// before each test
beforeEach(() => {
   navigateMock.mockReset();
   pathname = '/';
   authUser = { id: '1', name: 'Vinícius', residence_name: '', number_of_residents: 1 };
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === AuthUserContext) return { authUser: authUser };
      if (ctx === LoadingContext) return { loading: loading };
      return undefined;
   });
});


// tests
describe('Navbar tests', () => {

   // show display
   test('should display navbar with logo and welcome message', () => {
      render(<Navbar />);
      expect(screen.getByTestId('logo')).toBeVisible();
      expect(screen.getByText('Olá, Vinícius')).toBeInTheDocument();
   });

   
   // user account redirect
   test('should redirect to "/usuario" at button click', () => {
      render(<Navbar />);
      fireEvent.click(screen.getByRole('button'));

      expect(navigateMock).toHaveBeenCalledTimes(1);
      expect(navigateMock).toHaveBeenCalledWith('/usuario');
   });


   // selected button
   test('should apply "selected" class when in "/usuario" route', () => {
      pathname = '/usuario';
      render(<Navbar />);

      expect(screen.getByRole('button').className).toMatch(/selected/);
   });


   // user name < 30
   test('should render user lesser than 30 characteres', () => {
      render(<Navbar />);
      expect(screen.getByText(`Olá, ${ authUser.name }`)).toBeInTheDocument();
   });


   // user name > 30
   test('should render user greater than 30 characteres', () => {
      authUser.name = 'Pedro de Alcântara João Carlos Pereira';
      
      render(<Navbar />);
      expect(screen.getByText(`Olá, ${ authUser.name.slice(0, 30) }...`)).toBeInTheDocument();
   });


   // loading true
   test('should not navigate when loading is true', () => {
      loading = true;
      render(<Navbar />);

      fireEvent.click(screen.getByRole('button'));

      expect(navigateMock).not.toHaveBeenCalled();
   });

});