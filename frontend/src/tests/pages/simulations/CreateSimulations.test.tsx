
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import CreateSimulations from '@pages/simulations/CreateSimulations';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { simulationsService } from '@services/Simulations.service';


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


// simulations service - mock
vi.mock('@services/Simulations.service', () => ({
   simulationsService: {
      createSimulationService: vi.fn()
   }
}));
const mockedCreate = vi.mocked(simulationsService.createSimulationService);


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
const fillForm = (reduction: string, target?: string) => {
   fireEvent.change(screen.getByTestId('reduction_input'), { target: { value: reduction } });
   if (target) fireEvent.change(screen.getByRole('combobox'), { target: { value: target } });
};


// click on save button and wait the promises
const clickSave = async () => {
   await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Salvar simulação' }));
   });
};


// tests
describe('CreateSimulations tests', () => {

   // show display
   test('should display CreateSimulations page with mocked components', () => {
      render(<CreateSimulations />);

      expect(screen.getByTestId('create_simulations')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // target type icon
   test.each([
      { target: 'energy', icon: 'bolt' },
      { target: 'water', icon: 'water_drop' },
      { target: 'gas', icon: 'propane_tank' },
      { target: 'all', icon: 'done_all' }
   ])('should display $icon icon when target is $target', ({ target, icon }) => {
      render(<CreateSimulations />);

      fireEvent.change(screen.getByRole('combobox'), { target: { value: target } });

      expect(screen.getByRole('combobox')).toHaveValue(target);
      expect(screen.getByText(icon)).toBeInTheDocument();
   });


   // loading state
   test('should display Loading instead of form buttons', () => {
      loading = true;
      render(<CreateSimulations />);

      expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Salvar simulação' })).not.toBeInTheDocument();
   });


   // navigation
   test.each([
      'Cancelar', 'Voltar para simulações'
   ])('should navigate on %s click', (button) => {
      render(<CreateSimulations />);

      fireEvent.click(screen.getByRole('button', { name: new RegExp(button) }));

      expect(navigateMock).toHaveBeenCalledWith('/simulacoes');
      expect(mockedCreate).not.toHaveBeenCalled();
   });


   // back button while loading
   test('should not navigate on back click while loading', () => {
      loading = true;
      render(<CreateSimulations />);

      fireEvent.click(screen.getByRole('button', { name: /Voltar para simulações/ }));

      expect(navigateMock).not.toHaveBeenCalled();
   });


   // input validation
   test.each([
      '', '0', '100'
   ])('should not send the form when reduction is "%s"', async (reduction) => {
      render(<CreateSimulations />);
      fillForm(reduction);
      await clickSave();

      expect(mockedCreate).not.toHaveBeenCalled();
   });


   // successful submit
   test('should send simulation, show success modal and redirect after 4s', async () => {
      vi.useFakeTimers();
      mockedCreate.mockResolvedValue(
         apiResponse(
         true, 
         { id: '1' }, 
         ''
      ) as never
   );

      render(<CreateSimulations />);
      fillForm('15', 'water');
      await clickSave();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedCreate).toHaveBeenCalledWith({ reduction_percent: 15, target_type: 'water' });
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Simulação registrada com sucesso')).toBeInTheDocument();
      expect(navigateMock).not.toHaveBeenCalled();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Simulação registrada com sucesso')).not.toBeInTheDocument();
      expect(navigateMock).toHaveBeenCalledWith('/simulacoes');
   });


   // failed submit + close modal
   test('should open error modal when the api fails and close it', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedCreate.mockResolvedValue(
         apiResponse(
         false, 
         null, 
         'Simulação já existente'
      ) as never
   );

      render(<CreateSimulations />);
      fillForm('10');
      await clickSave();

      expect(screen.getByText(/Simulação já existente/)).toBeInTheDocument();
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(navigateMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

      expect(screen.queryByText(/Simulação já existente/)).not.toBeInTheDocument();
   });

});