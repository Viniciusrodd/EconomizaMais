
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import EditConsumption from '@pages/monthlyConsumption/EditConsumption';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';

// import hooks
import useMonthConsumption from '@hooks/monthlyConsumption/useMonthConsumption';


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
const validForm = { energy: '250.5', water: '15.25', gas: '3.6' };


// react router dom - mocks
vi.mock('react-router-dom', () => ({
   useNavigate: () => navigateMock,
   useParams: () => ({ id: 'cons-1' })
}));


// use context - mock
vi.mock('react', async () => {
   const actual = await vi.importActual<typeof import('react')>('react');
   return { ...actual, useContext: vi.fn() };
});
const mockedUseContext = vi.mocked(useContext);


// monthly consumption service - mock
vi.mock('@services/MonthlyConsumption.service', () => ({
   monthlyConsumptionService: {
      updateMonthConsService: vi.fn()
   }
}));
const mockedService = vi.mocked(monthlyConsumptionService.updateMonthConsService);


// hooks mocks
vi.mock('@hooks/monthlyConsumption/useMonthConsumption', () => ({ default: vi.fn() }));
const mockedMonthCons = vi.mocked(useMonthConsumption);


// navbar mock
vi.mock('@components/Navbar', () => ({
   default: () => <div data-testid="mock_navbar" />,
}));


// sidebar mock
vi.mock('@components/Sidebar', () => ({
   default: () => <div data-testid="mock_sidebar" />,
}));


// hooks default returns
const monthConsumption = {
   id: 'cons-1', year: 2026, month: 3, energy_kwh: 150, water_m3: 12, gas_m3: 3.6,
   created_at: new Date(), updated_at: new Date()
};


// before each test
beforeEach(() => {
   vi.resetAllMocks();
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      return undefined;
   });
   mockedMonthCons.mockReturnValue({ monthConsumption, monthConsAdvice: emptyModal } as never);
});


// after each test
afterEach(() => {
   vi.useRealTimers();
});


// fill the form inputs
const fillForm = (values: Record<string, string>) => {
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
describe('EditConsumption tests', () => {

   // show display
   test('should display EditConsumption page with mocked components', () => {
      render(<EditConsumption />);

      expect(screen.getByTestId('edit_consumption')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // route param
   test('should search the consumption by the route id', () => {
      render(<EditConsumption />);

      expect(mockedMonthCons).toHaveBeenCalledWith('cons-1');
   });


   // title
   test.each([
      { month: 3, label: '03/2026' },
      { month: 9, label: '09/2026' },
      { month: 10, label: '10/2026' }
   ])('should display $label on title', ({ month, label }) => {
      mockedMonthCons.mockReturnValue({
         monthConsumption: { ...monthConsumption, month }, monthConsAdvice: emptyModal
      } as never);

      render(<EditConsumption />);

      expect(screen.getByRole('heading', { name: /Editar consumo/ })).toHaveTextContent(label);
   });


   // current values
   test('should display current consumption as placeholders', () => {
      render(<EditConsumption />);

      expect(screen.getByPlaceholderText('consumo atual: 150.00')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('consumo atual: 12.00')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('consumo atual: 3.60')).toBeInTheDocument();
   });


   // hooks advices
   test('should display consumption advice modal', () => {
      mockedMonthCons.mockReturnValue({
         monthConsumption, monthConsAdvice: adviceModal('Erro no consumo')
      } as never);

      render(<EditConsumption />);

      expect(screen.getByText('Erro no consumo')).toBeInTheDocument();
   });


   // partial update
   test.each([
      { values: { energy: '200' }, payload: { energy_kwh: 200 } },
      { values: { water: '7' }, payload: { water_m3: 7 } },
      { values: { gas: '9.5' }, payload: { gas_m3: 9.5 } },
      { values: { energy: '0', gas: '9.5' }, payload: { gas_m3: 9.5 } },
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

      render(<EditConsumption />);
      fillForm(values as Record<string, string>);
      await clickSave();

      expect(mockedService).toHaveBeenCalledWith('cons-1', payload);
   });


   // loading state
   test('should display Loading instead of form buttons', () => {
      loading = true;
      render(<EditConsumption />);

      expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Salvar alterações' })).not.toBeInTheDocument();
   });


   // navigation
   test.each([
      'Cancelar', 'Voltar para meses de consumo'
   ])('should navigate on %s click', (button) => {
      render(<EditConsumption />);

      fireEvent.click(screen.getByRole('button', { name: new RegExp(button) }));

      expect(navigateMock).toHaveBeenCalledWith('/consumosMensais');
      expect(mockedService).not.toHaveBeenCalled();
   });


   // back button while loading
   test('should not navigate on back click while loading', () => {
      loading = true;
      render(<EditConsumption />);

      fireEvent.click(screen.getByRole('button', { name: /Voltar para meses de consumo/ }));

      expect(navigateMock).not.toHaveBeenCalled();
   });


   // successful submit
   test('should send consumption, show success modal and redirect after 4s', async () => {
      vi.useFakeTimers();
      mockedService.mockResolvedValue(
         apiResponse(
            true, 
            { id: '1' }, 
            ''
         ) as never
      );

      render(<EditConsumption />);
      fillForm(validForm);
      await clickSave();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedService).toHaveBeenCalledWith('cons-1', {
         energy_kwh: 250.5, water_m3: 15.25, gas_m3: 3.6
      });
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Mês de consumo atualizado com sucesso')).toBeInTheDocument();
      expect(navigateMock).not.toHaveBeenCalled();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Mês de consumo atualizado com sucesso')).not.toBeInTheDocument();
      expect(navigateMock).toHaveBeenCalledWith('/consumosMensais');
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

      render(<EditConsumption />);
      fillForm(validForm);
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
   ])('should display high value message for %s', async (field) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedService.mockRejectedValue(new Error('Falha na API'));

      render(<EditConsumption />);
      fillForm({ ...validForm, [field]: '1000' });
      await clickSave();

      expect(screen.getByText('Valor do mês de consumo muito alto')).toBeInTheDocument();
   });

});