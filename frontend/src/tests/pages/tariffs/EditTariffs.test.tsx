
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import EditTariffs from '@pages/tariffs/EditTariffs';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { tariffService } from '@services/Tariffs.service';

// import hooks
import useTariffs from '@hooks/tariffs/useTariffs';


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
const emptyModal = {
   title: '', msg: '', bttClose: false, bttEvent: false, display: false,
   onClose: () => {}, modalEvent: () => {}
};
const adviceModal = (msg: string) => ({
   ...emptyModal, title: 'Espere ❕', msg, display: true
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
      updateTariffService: vi.fn()
   }
}));
const mockedService = vi.mocked(tariffService.updateTariffService);


// hooks mocks
vi.mock('@hooks/tariffs/useTariffs', () => ({ default: vi.fn() }));
const mockedTariffs = vi.mocked(useTariffs);


// navbar mock
vi.mock('@components/Navbar', () => ({
   default: () => <div data-testid="mock_navbar" />,
}));


// sidebar mock
vi.mock('@components/Sidebar', () => ({
   default: () => <div data-testid="mock_sidebar" />,
}));


// hooks default returns
const tariffs = {
   id: '1', energy_tariff: 0.8, water_tariff: 6.5, gas_tariff: 8,
   created_at: new Date(2026, 0, 15), updated_at: new Date(2026, 1, 20)
};


// before each test
beforeEach(() => {
   vi.resetAllMocks();
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      return undefined;
   });
   mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: emptyModal } as never);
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
      fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));
   });
};


// tests
describe('EditTariffs tests', () => {

   // show display
   test('should display EditTariffs page with mocked components', () => {
      render(<EditTariffs />);

      expect(screen.getByTestId('edit_tariffs')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // current tariffs
   test('should display current tariffs as placeholders', () => {
      render(<EditTariffs />);

      expect(screen.getByPlaceholderText('tarifa atual: 0.80 Kwh')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('tarifa atual: 6.50 m³')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('tarifa atual: 8.00 m³')).toBeInTheDocument();
   });


   // back button
   test('should navigate on back click', () => {
      render(<EditTariffs />);

      fireEvent.click(screen.getByRole('button', { name: /Voltar para tarifas/ }));

      expect(navigateMock).toHaveBeenCalledWith('/tarifas');
   });


   // back button while loading
   test('should not navigate on back click while loading', () => {
      loading = true;
      render(<EditTariffs />);

      fireEvent.click(screen.getByRole('button', { name: /Voltar para tarifas/ }));

      expect(navigateMock).not.toHaveBeenCalled();
   });


   // partial update
   test.each([
      { values: { energy: '0.9' }, payload: { energy_tariff: 0.9 } },
      { values: { water: '7' }, payload: { water_tariff: 7 } },
      { values: { gas: '9.5' }, payload: { gas_tariff: 9.5 } },
      { values: { energy: '0', gas: '9.5' }, payload: { gas_tariff: 9.5 } },
      { values: {}, payload: {} }
   ])('should send only filled fields: $payload', async ({ values, payload }) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedService.mockResolvedValue(
         apiResponse(
            false, 
            null, 
            'Erro'
         ) as never
      );

      render(<EditTariffs />);
      fillForm(values);
      await clickSave();

      expect(mockedService).toHaveBeenCalledWith(payload);
   });


   // hooks advices
   test('should display tariffs advice modal', () => {
      mockedTariffs.mockReturnValue(
         { 
            tariffs, 
            tariffsAdvice: adviceModal('Erro em tarifas') 
         } as never
      );

      render(<EditTariffs />);

      expect(screen.getByText('Erro em tarifas')).toBeInTheDocument();
   });


   // loading state
   test('should display Loading instead of form buttons', () => {
      loading = true;
      render(<EditTariffs />);

      expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Salvar alterações' })).not.toBeInTheDocument();
   });


   // cancel
   test('should navigate on cancel click without sending data', () => {
      render(<EditTariffs />);

      fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

      expect(navigateMock).toHaveBeenCalledWith('/tarifas');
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

      render(<EditTariffs />);
      fillForm({ energy: '0.9', water: '7', gas: '9.5' });
      await clickSave();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedService).toHaveBeenCalledWith({ energy_tariff: 0.9, water_tariff: 7, gas_tariff: 9.5 });
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Tarifas atualizadas com sucesso')).toBeInTheDocument();
      expect(navigateMock).not.toHaveBeenCalled();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Tarifas atualizadas com sucesso')).not.toBeInTheDocument();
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

      render(<EditTariffs />);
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

      render(<EditTariffs />);
      fillForm({ energy: '1', water: '1', gas: '1', [field]: '1000' });
      await clickSave();

      expect(screen.getByText('Valor de tarifa muito alto')).toBeInTheDocument();
   });

});