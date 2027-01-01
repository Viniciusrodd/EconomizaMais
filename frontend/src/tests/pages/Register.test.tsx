
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, afterEach, test } from 'vitest';
import { act, useContext } from 'react';

// import pages
import Register from '@pages/Register';

// import contexts
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { userService } from '@services/User.service';

// import interfaces
import type { iApiResponse } from '@interfeces/ApiResponse.interface';


// utils
const navigateMock = vi.fn();
let loading = false;
const setLoadingMock = vi.fn();
const setStatusMock = vi.fn();
const setAuthUserMock = vi.fn();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const apiResponse = (success: boolean, data: any, error: string): iApiResponse => {
   return {
      success: success,
      message: success ? 'success' : '',
      data: data ? data : null, 
      errorMessage: error ? error : ''
   }
}


// react router dom - mocks
vi.mock('react-router-dom', () => ({
   useNavigate: () => navigateMock,
}));


// use context - mock
vi.mock('react', async () => {
   const actual = await vi.importActual<typeof import('react')>('react');
   return { ...actual, useContext: vi.fn() };
});
const mockedUseContext = vi.mocked(useContext);


// user service - mock
vi.mock('@services/User.service', () => ({
   userService: { signIn: vi.fn() }
}));
const mockedSignIn = vi.mocked(userService.signIn);


// before each test
beforeEach(() => {
   navigateMock.mockReset();
   setLoadingMock.mockReset();
   setStatusMock.mockReset();
   setAuthUserMock.mockReset();
   mockedSignIn.mockReset();

   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      if (ctx === AuthUserContext) return { setStatus: setStatusMock, setAuthUser: setAuthUserMock };
      return undefined;
   });
});

afterEach(() => {
   vi.useRealTimers();
});


// tests
describe('Register page tests', () => {
  
   // show display
   test('should display register page', () => {
      render(<Register />);

      expect(screen.getByTestId('register')).toBeVisible();
   });


   // loading state
   test('should display Loading when loading is true', () => {
      loading = true;
      render(<Register />);

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
   });


   // form inputs update state
   test('should update userData on input change', () => {
      render(<Register />);

      fireEvent.change(screen.getByPlaceholderText('Nome'), { target: { value: 'Vinícius' } });
      fireEvent.change(screen.getByPlaceholderText('Nome de residência'), { target: { value: 'Casa' } });
      fireEvent.change(screen.getByPlaceholderText('Número de residentes'), { target: { value: '3' } });

      expect(screen.getByPlaceholderText('Nome')).toHaveValue('Vinícius');
      expect(screen.getByPlaceholderText('Nome de residência')).toHaveValue('Casa');
      expect(screen.getByPlaceholderText('Número de residentes')).toHaveValue(3);
   });


   // successful sign in
   test('should open success modal and set auth context on successful sign in', async () => {
      const createdAt_default = new Date();
      const updatedAt_default = new Date();

      const data = apiResponse(
         true, 
         { id: '1', name: 'Vinícius', residence_name: 'Casa', number_of_residents: 3, created_at: createdAt_default, updated_at: updatedAt_default }, 
         ''
      );
      mockedSignIn.mockResolvedValue(data);

      render(<Register />);
      fireEvent.submit(screen.getByTestId('form'));

      expect(setLoadingMock).toHaveBeenCalledWith(true);

      await screen.findByText(/Registro feito com sucesso/);

      expect(setLoadingMock).toHaveBeenCalledWith(false);
      expect(setStatusMock).toHaveBeenCalledWith('authenticated');
      expect(setAuthUserMock).toHaveBeenCalledWith({
         id: '1', name: 'Vinícius', residence_name: 'Casa', number_of_residents: 3, created_at: createdAt_default, updated_at: updatedAt_default
      });
      expect(screen.getByText('Sucesso ✔️')).toBeInTheDocument();
   });


   // failed sign in
   test('should open error modal when sign in fails', async () => {
      const data = apiResponse(
         true, null, 'Erro ao registrar'
      );
      mockedSignIn.mockResolvedValue(data);

      render(<Register />);
      fireEvent.submit(screen.getByTestId('form'));

      await screen.findByText('Espere ❕');

      expect(setLoadingMock).toHaveBeenCalledWith(false);
      expect(screen.getByText(/Erro ao registrar/)).toBeInTheDocument();
      expect(setStatusMock).not.toHaveBeenCalled();
      expect(setAuthUserMock).not.toHaveBeenCalled();
   });


   // redirect after success
   test('should redirect to "/" 4 seconds after successful sign in', async () => {
      vi.useFakeTimers();
      const data = apiResponse(
         true, 
         { id: '1', name: 'Vinícius', residence_name: 'Casa', number_of_residents: 3, created_at: new Date(), updated_at: new Date() }, 
         ''
      );
      mockedSignIn.mockResolvedValue(data);

      render(<Register />);

      await act(async () => {
         fireEvent.submit(screen.getByTestId('form'));
      });

      expect(navigateMock).not.toHaveBeenCalled();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(navigateMock).toHaveBeenCalledWith('/');
   });


   // close modal
   test('should close modal and stop loading', async () => {
      const data = apiResponse(
         true, null, 'Erro'
      );
      mockedSignIn.mockResolvedValue(data);

      render(<Register />);
      fireEvent.submit(screen.getByTestId('form'));

      await screen.findByText('Espere ❕');

      fireEvent.click(screen.getByText('Tentar novamente'));

      expect(setLoadingMock).toHaveBeenCalledWith(false);
   });

});