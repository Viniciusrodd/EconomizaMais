
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import CreateTariffs from '@pages/tariffs/CreateTariffs';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { tariffService } from '@services/Tariffs.service';


// utils
const navigateMock = vi.fn();
const setLoadingMock = vi.fn();
let loading = false;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const apiResponse = (success: boolean, data: any, error: string) => ({
   success: success,
   message: success ? 'success' : '',
   data: data ? data : null,
   errorMessage: error ? error : ''
});


// react router dom - mocks
vi.mock('react-router-dom', () => ({
   useNavigate: () => navigateMock
}));


// use context - mock
vi.mock('react', async () => {
   const actual = await vi.importActual<typeof import('react')>('react');
   return { ...actual, useContext: vi.fn() };
});
const mockedUseContext = vi.mocked(useContext);


// tariffs service - mock
vi.mock('@services/Tariffs.service', () => ({
   tariffService: {
      createTariffService: vi.fn()
   }
}));
const mockedService = vi.mocked(tariffService.createTariffService);


// navbar mock
vi.mock('@components/Navbar', () => ({
   default: () => <div data-testid="mock_navbar" />,
}));


// sidebar mock
vi.mock('@components/Sidebar', () => ({
   default: () => <div data-testid="mock_sidebar" />,
}));


// before each test
beforeEach(() => {
   vi.resetAllMocks();
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      return undefined;
   });
});


// after each test
afterEach(() => {
   vi.useRealTimers();
});


// fill the form inputs
const fillForm = (values: { 
   energy?: string, water?: string, gas?: string 
}) => {
   Object.entries(values).forEach(([ field, value ]) => {
      fireEvent.change(screen.getByTestId(`${field}_input`), { target: { value } });
   });
};


// click on save button and wait the promises
const clickSave = async () => {
   await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Salvar tarifas' }));
   });
};


// tests
describe('CreateTariffs tests', () => {

   // show display
   test('should display CreateTariffs page with mocked components', () => {
      render(<CreateTariffs />);

      expect(screen.getByTestId('create_tariffs')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // loading state
   test('should display Loading instead of form buttons', () => {
      loading = true;
      render(<CreateTariffs />);

      expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Salvar tarifas' })).not.toBeInTheDocument();
   });


   // cancel
   test('should navigate on cancel click without sending data', () => {
      render(<CreateTariffs />);

      fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

      expect(navigateMock).toHaveBeenCalledWith('/tarifas');
      expect(mockedService).not.toHaveBeenCalled();
   });


   // required fields
   test('should not send the form with empty fields', async () => {
      render(<CreateTariffs />);
      fillForm({ energy: '0.9' });
      await clickSave();

      expect(mockedService).not.toHaveBeenCalled();
   });


   // successful submit
   test('should send tariffs, show success modal and redirect after 4s', async () => {
      vi.useFakeTimers();
      mockedService.mockResolvedValue(
         apiResponse(
            true, 
            { id: '1' }, 
            ''
         ) as never
      );

      render(<CreateTariffs />);
      fillForm({ energy: '0.9', water: '7', gas: '9.5' });
      await clickSave();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedService).toHaveBeenCalledWith({ energy_tariff: 0.9, water_tariff: 7, gas_tariff: 9.5 });
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Tarifas registradas com sucesso')).toBeInTheDocument();
      expect(navigateMock).not.toHaveBeenCalled();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Tarifas registradas com sucesso')).not.toBeInTheDocument();
      expect(navigateMock).toHaveBeenCalledWith('/tarifas');
   });


   // failed submit + close modal
   test('should open error modal when the api fails and close it', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedService.mockResolvedValue(
         apiResponse(
            false, 
            null, 
            'Falha na API'
         ) as never
      );

      render(<CreateTariffs />);
      fillForm({ energy: '0.9', water: '7', gas: '9.5' });
      await clickSave();

      expect(screen.getByText(/Falha na API/)).toBeInTheDocument();
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(navigateMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

      expect(screen.queryByText(/Falha na API/)).not.toBeInTheDocument();
   });


   // high value message
   test.each([
      'energy', 'water', 'gas'
   ])('should display high value message for $field tariff', async (field) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedService.mockRejectedValue(new Error('Falha na API'));

      render(<CreateTariffs />);
      fillForm({ energy: '1', water: '1', gas: '1', [field]: '1000' });
      await clickSave();

      expect(screen.getByText('Valor de tarifa muito alto')).toBeInTheDocument();
   });

});