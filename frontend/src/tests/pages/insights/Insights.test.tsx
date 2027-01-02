
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import Insights from '@pages/insights/Insights';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import interfaces
import type { AIInsightResponseDTO, Insight_category, Consume_type } from '@DTOs/aiInsights.dtos';

// import hooks
import useInsights from '@hooks/insights/useInsights';

// import services
import { aiInsightsService } from '@services/AiInsights.service';


// utils
const navigateMock = vi.fn();
const setLoadingMock = vi.fn();
const setInsightsListMock = vi.fn();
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


// ai insights service - mock
vi.mock('@services/AiInsights.service', () => ({
   aiInsightsService: {
      deleteAiInsightService: vi.fn()
   }
}));
const mockedDelete = vi.mocked(aiInsightsService.deleteAiInsightService);


// hooks mocks
vi.mock('@hooks/insights/useInsights', () => ({ default: vi.fn() }));
const mockedInsights = vi.mocked(useInsights);


// navbar mock
vi.mock('@components/Navbar', () => ({
   default: () => <div data-testid="mock_navbar" />,
}));


// sidebar mock
vi.mock('@components/Sidebar', () => ({
   default: () => <div data-testid="mock_sidebar" />,
}));


// hooks default returns
const insight = (id: string, insight_category: Insight_category, consume_type: Consume_type): AIInsightResponseDTO => ({
   id, insight_category, consume_type, input_summary: '', ai_response: `Resposta ${id}`, created_at: new Date()
});
const list = [
   insight('1', 'anomalies', 'energy'),
   insight('2', 'anomalies', 'water'),
   insight('3', 'patterns', 'gas'),
   insight('4', 'tips', 'water')
];

// the list must keep the same reference between renders (useEffect dependency)
const hookReturn = (insightsList: AIInsightResponseDTO[], insightsAdvice = emptyModal) => ({
   insightsList, setInsightsList: setInsightsListMock, insightsAdvice
}) as never;


// before each test
beforeEach(() => {
   vi.resetAllMocks();
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      return undefined;
   });
   mockedInsights.mockReturnValue(hookReturn(list));
});


// after each test
afterEach(() => {
   vi.useRealTimers();
});


// current insight title
const title = () => screen.getByRole('heading', { name: /no consumo de/ });


// select a category filter
const selectFilter = (name: RegExp) => {
   fireEvent.click(screen.getByRole('button', { name }));
};


// open delete modal
const openDelete = () => {
   fireEvent.click(screen.getByRole('button', { name: /Excluir/ }));
};


// confirm delete and wait the promises
const confirmDelete = async () => {
   openDelete();

   await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Tenho certeza' }));
   });
};


// tests
describe('Insights tests', () => {

   // show display
   test('should display Insights page with mocked components', () => {
      render(<Insights />);

      expect(screen.getByTestId('insights')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // first insight
   test('should display the first anomaly', () => {
      render(<Insights />);

      expect(title()).toHaveTextContent('Anomalias no consumo de energia');
      expect(screen.getByText('Resposta 1')).toBeInTheDocument();
   });


   // filters
   test.each([
      { filter: /Padrões/, label: 'Padrões no consumo de gás', response: 'Resposta 3' },
      { filter: /Dicas/, label: 'Dicas no consumo de água', response: 'Resposta 4' }
   ])('should display $label', ({ filter, label, response }) => {
      render(<Insights />);

      selectFilter(filter);

      expect(title()).toHaveTextContent(label);
      expect(screen.getByText(response)).toBeInTheDocument();
      expect(screen.queryByTestId('next_btt')).not.toBeInTheDocument();
   });


   // carousel and limits
   test('should move between insights without passing the limits', () => {
      render(<Insights />);

      fireEvent.click(screen.getByTestId('prev_btt'));
      expect(screen.getByText('Resposta 1')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('next_btt'));
      fireEvent.click(screen.getByTestId('next_btt'));
      expect(title()).toHaveTextContent('Anomalias no consumo de água');
      expect(screen.getByText('Resposta 2')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('prev_btt'));
      expect(screen.getByText('Resposta 1')).toBeInTheDocument();
   });


   /*
   // index reset
   test('should return to the first insight when the filter changes', () => {
      render(<Insights />);

      fireEvent.click(screen.getByTestId('next_btt'));
      selectFilter(/Dicas/);
      selectFilter(/Anomalias/);

      expect(screen.getByText('Resposta 1')).toBeInTheDocument();
   });
   */


   // empty list
   test('should not display delete button or answers without insights', () => {
      mockedInsights.mockReturnValue(hookReturn([]));

      render(<Insights />);

      expect(screen.queryByText(/Resposta/)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Excluir/ })).not.toBeInTheDocument();
      expect(screen.queryByTestId('next_btt')).not.toBeInTheDocument();
   });


   // loading state
   test('should display Loading instead of create and delete buttons', () => {
      loading = true;
      render(<Insights />);

      expect(screen.queryByRole('button', { name: /Criar insight/ })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Excluir/ })).not.toBeInTheDocument();
   });


   // navigation
   test('should navigate on create click', () => {
      render(<Insights />);

      fireEvent.click(screen.getByRole('button', { name: /Criar insight/ }));

      expect(navigateMock).toHaveBeenCalledWith('/insights/criacao');
   });


   // hooks advices
   test('should display insights advice modal', () => {
      mockedInsights.mockReturnValue(hookReturn(list, adviceModal('Erro em insights')));

      render(<Insights />);

      expect(screen.getByText('Erro em insights')).toBeInTheDocument();
   });


   // cancel delete
   test('should close the confirmation without deleting', () => {
      render(<Insights />);
      openDelete();

      fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));

      expect(screen.queryByText(/Tem certeza que deseja/)).not.toBeInTheDocument();
      expect(mockedDelete).not.toHaveBeenCalled();
   });


   // successful delete
   test('should delete insight and remove it from the list after 4s', async () => {
      vi.useFakeTimers();
      mockedDelete.mockResolvedValue({ success: true } as never);

      render(<Insights />);
      await confirmDelete();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedDelete).toHaveBeenCalledWith('1');
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Insight deletado com sucesso')).toBeInTheDocument();
      expect(setInsightsListMock).not.toHaveBeenCalled();

      await act(async () => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Insight deletado com sucesso')).not.toBeInTheDocument();

      // run the updater sent to setInsightsList
      const updater = setInsightsListMock.mock.calls[0][0];
      expect(updater(list)).toEqual(list.slice(1));
   });


   // failed delete + close modal
   test('should open error modal when delete fails and close it', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedDelete.mockResolvedValue({ success: false, errorMessage: 'Falha ao deletar' } as never);

      render(<Insights />);
      await confirmDelete();

      expect(screen.getByText(/Falha ao deletar/)).toBeInTheDocument();
      expect(setInsightsListMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

      expect(screen.queryByText(/Falha ao deletar/)).not.toBeInTheDocument();
   });

});