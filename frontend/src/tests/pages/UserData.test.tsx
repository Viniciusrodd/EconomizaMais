
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import UserData from '@pages/UserData';

// import contexts
import { AuthUserContext } from '@contexts/AuthUser/AuthUser.context';
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { userService } from '@services/User.service';

// import interfaces
import type { iAuthUser } from '@interfeces/frontend/AuthUser.interface';
import type { iApiResponse } from '@interfeces/ApiResponse.interface';


// utils
const navigateMock = vi.fn();
const setLoadingMock = vi.fn();
const setStatusMock = vi.fn();
const setAuthUserMock = vi.fn();
let pathname = '/';
let loading = false;
let authUser: iAuthUser; 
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
   useLocation: () => ({ pathname })
}));


// use context - mock
vi.mock('react', async () => {
   const actual = await vi.importActual<typeof import('react')>('react');
   return { ...actual, useContext: vi.fn() };
});
const mockedUseContext = vi.mocked(useContext);


// user service - mock
vi.mock('@services/User.service', () => ({
   userService: { 
      updateUser: vi.fn(), 
      deleteUser: vi.fn()
   }
}));
const mockedUpdateUser = vi.mocked(userService.updateUser);
const mockedDeleteUser = vi.mocked(userService.deleteUser);


// navbar mock
vi.mock('@components/Navbar', () => ({
   default: () => <div data-testid="mock_navbar" />,
}));


// sidebar mock
vi.mock('@components/Sidebar', () => ({
   default: () => <div data-testid="mock_sidebar" />,
}))


// before each test
beforeEach(() => {
   navigateMock.mockReset();
   setLoadingMock.mockReset();
   setStatusMock.mockReset();
   setAuthUserMock.mockReset();
   mockedUpdateUser.mockReset();
   mockedDeleteUser.mockReset();

   pathname = '/';
   loading = false;
   authUser = { id: '1', name: 'Vinícius', residence_name: '', number_of_residents: 1 };

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      if (ctx === AuthUserContext) return { setStatus: setStatusMock, authUser, setAuthUser: setAuthUserMock };
      return undefined;
   });
});


afterEach(() => {
   vi.useRealTimers();
});


// tests
describe('User data tests', () => {

   // show display
   test('should display user data page with mocked components', () => {
      render(<UserData />);

      expect(screen.getByTestId('userData')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // loading state
   test('should display Loading when loading is true', () => {
      loading = true;
      render(<UserData />);

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
   });


   // close modal
   test('should close modal and stop loading', async () => {
      const data = apiResponse(
         false, null, 'Erro'
      );
      mockedUpdateUser.mockResolvedValue(data);

      render(<UserData />);
      fireEvent.submit(screen.getByTestId('form'));

      await screen.findByText('Espere ❕');

      fireEvent.click(screen.getByText('Tentar novamente'));

      expect(setLoadingMock).toHaveBeenCalledWith(false);
   });


   // form inputs update state
   test('should update userData on input change', () => {
      render(<UserData />);

      fireEvent.change(screen.getByPlaceholderText(authUser.name), { target: { value: 'Vinícius Rodrigues' } });
      fireEvent.change(screen.getByPlaceholderText(authUser.residence_name), { target: { value: 'Casa' } });
      fireEvent.change(screen.getByPlaceholderText(authUser.number_of_residents), { target: { value: '3' } });

      expect(screen.getByPlaceholderText(authUser.name)).toHaveValue('Vinícius Rodrigues');
      expect(screen.getByPlaceholderText(authUser.residence_name)).toHaveValue('Casa');
      expect(screen.getByPlaceholderText(authUser.number_of_residents)).toHaveValue(3);
   });


   // successful update
   test('should open success modal and set new auth context on successful update', async () => {
      const createdAt_default = new Date();
      const updatedAt_default = new Date();

      const data = apiResponse(
         true, 
         { id: '1', name: 'Vinícius', residence_name: 'Casa', number_of_residents: 3, created_at: createdAt_default, updated_at: updatedAt_default }, 
         ''
      );
      mockedUpdateUser.mockResolvedValue(data);

      render(<UserData />);
      fireEvent.submit(screen.getByTestId('form'));

      expect(setLoadingMock).toHaveBeenCalledWith(true);

      await screen.findByText(/Usuário atualizado com sucesso/);

      expect(screen.getByText('Sucesso ✔️')).toBeInTheDocument();
      expect(setLoadingMock).toHaveBeenCalledWith(false);
      expect(setAuthUserMock).toHaveBeenCalledWith({
         id: '1', name: 'Vinícius', residence_name: 'Casa', number_of_residents: 3, created_at: createdAt_default, updated_at: updatedAt_default
      });
   });


   // failed update
   test('should open error modal when udpate fails', async () => {
      const data = apiResponse(
         false, null, 'Erro ao atualizar'
      );
      mockedUpdateUser.mockResolvedValue(data);

      render(<UserData />);
      fireEvent.submit(screen.getByTestId('form'));

      await screen.findByText('Espere ❕');

      expect(setLoadingMock).toHaveBeenCalledWith(false);
      expect(screen.getByText(/Erro ao atualizar/)).toBeInTheDocument();
   });


   // delete confirm
   test('should open modal to confirm delete user', () => {
      render(<UserData />);

      fireEvent.click(screen.getByTestId('deleteBtt'));

      expect(screen.getByText('Espere ❕')).toBeInTheDocument();
      expect(screen.getByText('Tem certeza que deseja deletar o usuário ?')).toBeInTheDocument();
   });


   // successful delete
   test('should open success modal and set new auth context on successful delete', async () => {
      vi.useFakeTimers();

      const data = apiResponse(
         true,
         { id: '', name: '', number_of_residents: 0, residence_name: '' },
         ''
      )
      mockedDeleteUser.mockResolvedValue(data);

      render(<UserData />);

      fireEvent.click(screen.getByTestId('deleteBtt'));
      expect(screen.getByText('Espere ❕')).toBeInTheDocument();

      await act(async () => {
         fireEvent.click(screen.getByText('Tenho certeza'));
         await Promise.resolve();
      });

      expect(setLoadingMock).toHaveBeenCalledWith(true);

      expect(screen.getByText(/Usuário deletado com sucesso/)).toBeInTheDocument();

      await act(async () => {
         vi.advanceTimersByTime(4000);
         await Promise.resolve();
      });
      
      expect(setLoadingMock).toHaveBeenCalledWith(false);
      expect(setAuthUserMock).toHaveBeenCalledWith({ id: '', name: '', number_of_residents: 0, residence_name: '' });
      expect(setStatusMock).toHaveBeenCalledWith('unauthenticated');

      vi.useRealTimers();
   });

   
   // failed delete
   test('should open error modal when delete fails', async () => {
      const data = apiResponse(
         false, null, 'Erro ao deletar'
      );
      mockedDeleteUser.mockResolvedValue(data);

      render(<UserData />);
      
      fireEvent.click(screen.getByTestId('deleteBtt'));
      expect(screen.getByText('Espere ❕')).toBeInTheDocument();

      await act(async () => {
         fireEvent.click(screen.getByText('Tenho certeza'));
         await Promise.resolve();
      });

      expect(setLoadingMock).toHaveBeenCalledWith(false);
      expect(screen.getByText(/Erro ao deletar/)).toBeInTheDocument();
   });

});