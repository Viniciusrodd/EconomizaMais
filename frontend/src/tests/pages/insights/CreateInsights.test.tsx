
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import CreateInsights from '@pages/insights/CreateInsights';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { aiInsightsService } from '@services/AiInsights.service';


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


// ai insights service - mock
vi.mock('@services/AiInsights.service', () => ({
   aiInsightsService: {
      createAiInsightsService: vi.fn()
   }
}));
const mockedCreate = vi.mocked(aiInsightsService.createAiInsightsService);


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


// change a select value (searched by title)
const select = (title: 'consume_type' | 'insight_category', value: string) => {
   fireEvent.change(screen.getByTitle(title), { target: { value } });
};


// click on create button and wait the promises
const clickCreate = async () => {
   await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Criar insight' }));
   });
};


// tests
describe('CreateInsights tests', () => {

   // show display
   test('should display CreateInsights page with mocked components', () => {
      render(<CreateInsights />);

      expect(screen.getByTestId('create_insights')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // select icons
   test.each([
      { title: 'consume_type' as const, value: 'energy', icon: 'bolt' },
      { title: 'consume_type' as const, value: 'water', icon: 'water_drop' },
      { title: 'consume_type' as const, value: 'gas', icon: 'propane_tank' },
      { title: 'insight_category' as const, value: 'anomalies', icon: 'warning' },
      { title: 'insight_category' as const, value: 'patterns', icon: 'pattern' },
      { title: 'insight_category' as const, value: 'tips', icon: 'lightbulb_2' }
   ])('should display $icon icon when $title is $value', ({ title, value, icon }) => {
      render(<CreateInsights />);

      select(title, value);

      expect(screen.getByTitle(title)).toHaveValue(value);
      expect(screen.getByText(icon)).toBeInTheDocument();
   });


   // loading state
   test('should display Loading instead of form buttons', () => {
      loading = true;
      render(<CreateInsights />);

      expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Criar insight' })).not.toBeInTheDocument();
   });


   // navigation
   test.each([
      'Cancelar', 'Voltar para insights'
   ])('should navigate on %s click', (button) => {
      render(<CreateInsights />);

      fireEvent.click(screen.getByRole('button', { name: new RegExp(button) }));

      expect(navigateMock).toHaveBeenCalledWith('/insights');
      expect(mockedCreate).not.toHaveBeenCalled();
   });


   // back button while loading
   test('should not navigate on back click while loading', () => {
      loading = true;
      render(<CreateInsights />);

      fireEvent.click(screen.getByRole('button', { name: /Voltar para insights/ }));

      expect(navigateMock).not.toHaveBeenCalled();
   });


   // default values
   test('should send the default values', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedCreate.mockResolvedValue(
         apiResponse(
            false, 
            null, 
            'Erro'
         ) as never
      );

      render(<CreateInsights />);
      await clickCreate();

      expect(mockedCreate).toHaveBeenCalledWith({ consume_type: 'energy', insight_category: 'anomalies' });
   });


   // successful submit
   test('should send insight, show success modal and redirect after 4s', async () => {
      vi.useFakeTimers();
      mockedCreate.mockResolvedValue(
         apiResponse(
            true, 
            { id: '1' }, 
            ''
         ) as never
      );

      render(<CreateInsights />);
      select('consume_type', 'water');
      select('insight_category', 'tips');
      await clickCreate();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedCreate).toHaveBeenCalledWith({ consume_type: 'water', insight_category: 'tips' });
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Insight registrado com sucesso')).toBeInTheDocument();
      expect(navigateMock).not.toHaveBeenCalled();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Insight registrado com sucesso')).not.toBeInTheDocument();
      expect(navigateMock).toHaveBeenCalledWith('/insights');
   });


   // failed submit + close modal
   test('should open error modal when the api fails and close it', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedCreate.mockResolvedValue(
         apiResponse(
            false, 
            null, 
            'Insight já existente'
         ) as never
      );

      render(<CreateInsights />);
      await clickCreate();

      expect(screen.getByText(/Insight já existente/)).toBeInTheDocument();
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(navigateMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

      expect(screen.queryByText(/Insight já existente/)).not.toBeInTheDocument();
   });

});