
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import CreateConsumption from '@pages/monthlyConsumption/CreateConsumption';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';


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

// current year
const year = new Date().getFullYear();
const validForm = { month: '3', year: `${year}`, energy: '250.5', water: '15.25', gas: '3.6' };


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


// monthly consumption service - mock
vi.mock('@services/MonthlyConsumption.service', () => ({
   monthlyConsumptionService: {
      createMonthConsService: vi.fn()
   }
}));
const mockedService = vi.mocked(monthlyConsumptionService.createMonthConsService);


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
const fillForm = (values: Record<string, string>) => {
   Object.entries(values).forEach(([ field, value ]) => {
      fireEvent.change(screen.getByTestId(`${field}_input`), { target: { value } });
   });
};


// click on save button and wait the promises
const clickSave = async () => {
   await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Salvar consumo' }));
   });
};


// tests
describe('CreateConsumption tests', () => {

   // show display
   test('should display CreateConsumption page with mocked components', () => {
      render(<CreateConsumption />);

      expect(screen.getByTestId('create_consumption')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // loading state
   test('should display Loading instead of form buttons', () => {
      loading = true;
      render(<CreateConsumption />);

      expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Salvar consumo' })).not.toBeInTheDocument();
   });


   // navigation
   test.each([
      'Cancelar', 'Voltar para meses de consumo'
   ])('should navigate on %s click', (button) => {
      render(<CreateConsumption />);

      fireEvent.click(screen.getByRole('button', { name: new RegExp(button) }));

      expect(navigateMock).toHaveBeenCalledWith('/consumosMensais');
      expect(mockedService).not.toHaveBeenCalled();
   });


   // back button while loading
   test('should not navigate on back click while loading', () => {
      loading = true;
      render(<CreateConsumption />);

      fireEvent.click(screen.getByRole('button', { name: /Voltar para meses de consumo/ }));

      expect(navigateMock).not.toHaveBeenCalled();
   });


   // input validation
   test.each([
      { field: 'month', value: '' },
      { field: 'month', value: '0' },
      { field: 'month', value: '13' },
      { field: 'year', value: `${year - 2}` },
      { field: 'year', value: `${year + 1}` },
      { field: 'energy', value: '-1' },
      { field: 'water', value: '' },
      { field: 'gas', value: '-1' }
   ])('should not send the form when $field is "$value"', async ({ field, value }) => {
      render(<CreateConsumption />);
      fillForm({ ...validForm, [field]: value });
      await clickSave();

      expect(mockedService).not.toHaveBeenCalled();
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

      render(<CreateConsumption />);
      fillForm(validForm);
      await clickSave();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedService).toHaveBeenCalledWith({
         month: 3, year, energy_kwh: 250.5, water_m3: 15.25, gas_m3: 3.6
      });
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Mês de consumo registrado com sucesso')).toBeInTheDocument();
      expect(navigateMock).not.toHaveBeenCalled();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Mês de consumo registrado com sucesso')).not.toBeInTheDocument();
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

      render(<CreateConsumption />);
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

      render(<CreateConsumption />);
      fillForm({ ...validForm, [field]: '1000' });
      await clickSave();

      expect(screen.getByText('Valor do mês de consumo muito alto')).toBeInTheDocument();
   });

});