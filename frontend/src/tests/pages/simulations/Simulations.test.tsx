
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import Simulations from '@pages/simulations/Simulations';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import interfaces
import type { SimulationResponseDTO, targetType } from '@DTOs/Simulations.dtos';

// import services
import { simulationsService } from '@services/Simulations.service';

// import hooks
import useSimulations from '@hooks/simulations/useSimulations';


// utils
const navigateMock = vi.fn();
const setLoadingMock = vi.fn();
const setSimulationsListMock = vi.fn();
let loading = false;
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


// simulations service - mock
vi.mock('@services/Simulations.service', () => ({
   simulationsService: {
      deleteSimulationService: vi.fn()
   }
}));
const mockedDelete = vi.mocked(simulationsService.deleteSimulationService);


// hooks mocks
vi.mock('@hooks/simulations/useSimulations', () => ({ default: vi.fn() }));
const mockedSimulations = vi.mocked(useSimulations);


// navbar mock
vi.mock('@components/Navbar', () => ({
   default: () => <div data-testid="mock_navbar" />,
}));


// sidebar mock
vi.mock('@components/Sidebar', () => ({
   default: () => <div data-testid="mock_sidebar" />,
}));


// donut chart mock
vi.mock('@components/DonutChart', () => ({
   default: (props: { percent: number }) => (
      <div data-testid="mock_donut_chart">{ props.percent }</div>
   ),
}));


// hooks default returns
const simulation = (id: string, target_type: targetType, reduction_percent: number): SimulationResponseDTO => ({
   id, target_type, reduction_percent, monthly_saving: 12, annual_saving: 144,
   environmental_impact: 1.47, feedback: `Feedback ${id}`, created_at: new Date()
});
const list = [
   simulation('1', 'all', 10),
   simulation('2', 'all', 20),
   simulation('3', 'energy', 30),
   simulation('4', 'water', 40),
   simulation('5', 'gas', 50)
];

// the list must keep the same reference between renders (useEffect dependency)
const hookReturn = (simulationsList: SimulationResponseDTO[], simulationAdvice = emptyModal) => ({
   simulationsList, setSimulationsList: setSimulationsListMock, simulationAdvice
}) as never;


// before each test
beforeEach(() => {
   vi.resetAllMocks();
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      return undefined;
   });
   mockedSimulations.mockReturnValue(hookReturn(list));
});


// after each test
afterEach(() => {
   vi.useRealTimers();
});


// current simulation title
const title = () => screen.getByRole('heading', { name: /Simulação sobre/ });


// select a target type filter
const selectFilter = (name: RegExp) => {
   fireEvent.click(screen.getByRole('button', { name }));
};


// open delete modal and confirm it
const confirmDelete = async () => {
   fireEvent.click(screen.getByRole('button', { name: /Excluir simulação/ }));

   await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Tenho certeza' }));
   });
};


// tests
describe('Simulations tests', () => {

   // show display
   test('should display Simulations page with mocked components', () => {
      render(<Simulations />);

      expect(screen.getByTestId('simulations')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
      expect(screen.getByTestId('mock_donut_chart')).toBeVisible();
   });


   // simulation data
   test('should display the first simulation data', () => {
      const { container } = render(<Simulations />);

      expect(title()).toHaveTextContent('Simulação sobre 10% de redução no consumo de todas');
      expect(screen.getByTestId('mock_donut_chart')).toHaveTextContent('10');
      expect(container).toHaveTextContent('Redução de: 10%');
      expect(container).toHaveTextContent('Economia anual: R$ 144');
      expect(container).toHaveTextContent('Economia mensal: R$ 12');
      expect(container).toHaveTextContent('Impacto estimado: -1.47kg CO₂ /Kwh e m3');
      expect(screen.getByText('Feedback 1')).toBeInTheDocument();
   });


   // filters
   test.each([
      { filter: /Energia/, percent: 30, label: 'energia', unit: 'Kwh' },
      { filter: /Água/, percent: 40, label: 'água', unit: 'm3' },
      { filter: /Gás/, percent: 50, label: 'gás', unit: 'm3' }
   ])('should filter $label simulations', ({ filter, percent, label, unit }) => {
      const { container } = render(<Simulations />);

      selectFilter(filter);

      expect(title()).toHaveTextContent(`Simulação sobre ${percent}% de redução no consumo de ${label}`);
      expect(container).toHaveTextContent(`kg CO₂ /${unit}`);
      expect(screen.queryByTestId('next_btt')).not.toBeInTheDocument();
   });


   // carousel and limits
   test('should move between simulations without passing the limits', () => {
      render(<Simulations />);

      fireEvent.click(screen.getByTestId('prev_btt'));
      expect(title()).toHaveTextContent('10%');

      fireEvent.click(screen.getByTestId('next_btt'));
      fireEvent.click(screen.getByTestId('next_btt'));
      expect(title()).toHaveTextContent('20%');

      fireEvent.click(screen.getByTestId('prev_btt'));
      expect(title()).toHaveTextContent('10%');
   });


   // index reset
   test('should return to the first simulation when the filter changes', () => {
      render(<Simulations />);

      fireEvent.click(screen.getByTestId('next_btt'));
      selectFilter(/Energia/);
      selectFilter(/Todos/);

      expect(title()).toHaveTextContent('10%');
   });


   // empty list
   test('should display an empty simulation without delete button', () => {
      mockedSimulations.mockReturnValue(hookReturn([]));

      render(<Simulations />);

      expect(title()).toHaveTextContent('Simulação sobre 0% de redução');
      expect(screen.queryByRole('button', { name: /Excluir simulação/ })).not.toBeInTheDocument();
      expect(screen.queryByTestId('next_btt')).not.toBeInTheDocument();
   });


   // loading state
   test('should display Loading instead of create and delete buttons', () => {
      loading = true;
      render(<Simulations />);

      expect(screen.queryByRole('button', { name: /Criar simulação/ })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Excluir simulação/ })).not.toBeInTheDocument();
   });


   // navigation
   test('should navigate on create click', () => {
      render(<Simulations />);

      fireEvent.click(screen.getByRole('button', { name: /Criar simulação/ }));

      expect(navigateMock).toHaveBeenCalledWith('/simulacoes/criacao');
   });


   // hooks advices
   test('should display simulations advice modal', () => {
      mockedSimulations.mockReturnValue(
         hookReturn(
            list, 
            adviceModal('Erro em simulações')
         )
      );

      render(<Simulations />);

      expect(screen.getByText('Erro em simulações')).toBeInTheDocument();
   });


   // cancel delete
   test('should close the confirmation without deleting', () => {
      render(<Simulations />);

      fireEvent.click(screen.getByRole('button', { name: /Excluir simulação/ }));
      expect(screen.getByText(/Tem certeza que deseja/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));

      expect(screen.queryByText(/Tem certeza que deseja/)).not.toBeInTheDocument();
      expect(mockedDelete).not.toHaveBeenCalled();
   });


   // successful delete
   test('should delete simulation and remove it from the list after 4s', async () => {
      vi.useFakeTimers();
      mockedDelete.mockResolvedValue({ success: true } as never);

      render(<Simulations />);
      await confirmDelete();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedDelete).toHaveBeenCalledWith('1');
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Simulação deletada com sucesso')).toBeInTheDocument();
      expect(setSimulationsListMock).not.toHaveBeenCalled();

      await act(async () => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Simulação deletada com sucesso')).not.toBeInTheDocument();

      // run the updater sent to setSimulationsList
      const updater = setSimulationsListMock.mock.calls[0][0];
      expect(updater(list)).toEqual(list.slice(1));
   });


   // failed delete + close modal
   test('should open error modal when delete fails and close it', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedDelete.mockRejectedValue(new Error('Falha ao deletar'));

      render(<Simulations />);
      await confirmDelete();

      expect(screen.getByText(/Falha ao deletar/)).toBeInTheDocument();
      expect(setSimulationsListMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

      expect(screen.queryByText(/Falha ao deletar/)).not.toBeInTheDocument();
   });

});