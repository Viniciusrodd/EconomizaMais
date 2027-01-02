
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test } from 'vitest';

// import pages
import Dashboard from '@pages/Dashboard';

// import interfaces
import type { iMonthlyResume } from '@interfeces/frontend/MonthlyResume.interface';
import type { iTotalUsage } from '@interfeces/frontend/TotalUsage.interface';

// import hooks
import useTariffs from '@hooks/dashboard/useTariffs';
import useMonthConsumptions from '@hooks/dashboard/useMonthConsumptions';
import useMonthConsSummary from '@hooks/dashboard/useMonthConsSummary';


// utils
const navigateMock = vi.fn();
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


// hooks mocks
vi.mock('@hooks/dashboard/useTariffs', () => ({ default: vi.fn() }));
vi.mock('@hooks/dashboard/useMonthConsumptions', () => ({ default: vi.fn() }));
vi.mock('@hooks/dashboard/useMonthConsSummary', () => ({ default: vi.fn() }));
const mockedTariffs = vi.mocked(useTariffs);
const mockedMonthCons = vi.mocked(useMonthConsumptions);
const mockedSummary = vi.mocked(useMonthConsSummary);


// navbar mock
vi.mock('@components/Navbar', () => ({
   default: () => <div data-testid="mock_navbar" />,
}));


// sidebar mock
vi.mock('@components/Sidebar', () => ({
   default: () => <div data-testid="mock_sidebar" />,
}));


// monthly resume mock - exposes the props built by the page
vi.mock('@components/MonthlyResume', () => ({
   default: (props: iMonthlyResume) => (
      <div data-testid="mock_monthly_resume">
         <p data-testid="resume_index">{ props.currentIndex }</p>
         <p data-testid="resume_summary">{ JSON.stringify(props.getSummary()) }</p>
         <p data-testid="resume_percent">{ props.visualPercent() }</p>
         <button type='button' onClick={ props.goPrev }>prev</button>
         <button type='button' onClick={ props.goNext }>next</button>
      </div>
   ),
}));


// total usage mock - exposes the totals calculated by the page
vi.mock('@components/TotalUsage', () => ({
   default: (props: iTotalUsage) => (
      <div data-testid="mock_total_usage">{ `${props.energy}|${props.water}|${props.gas}` }</div>
   ),
}));


// hooks default returns
const tariffs = {
   id: '1', energy_tariff: 0.8, water_tariff: 6.5, gas_tariff: 8,
   created_at: new Date(), updated_at: new Date()
};
const month = (m: number) => ({
   id: `${m}`, year: 2026, month: m, energy_kwh: 150, water_m3: 12, gas_m3: 3.6,
   created_at: new Date(), updated_at: new Date()
});
const summary = (average: number) => ({
   average_consume: average, highest_consume_month: 'Janeiro', variation_last_month: 5
});
const emptySummary = {
   average_consume: 0, highest_consume_month: '', variation_last_month: 0
};
const energy = summary(200);
const water = summary(12);
const gas = summary(3);

const monthConsReturn = (overrides = {}) => ({
   monthConsList: [month(1), month(2)],
   consumptionScore: [{ id: '1', consumption: 1 }, { id: '2', consumption: 2 }],
   monthConsAdvice: emptyModal,
   ...overrides
}) as never;

const summaryReturn = (overrides = {}) => ({
   energySummary: energy,
   waterSummary: water,
   gasSummary: gas,
   monthConsSummaryAdvice: emptyModal,
   ...overrides
}) as never;


// before each test
beforeEach(() => {
   vi.resetAllMocks();

   mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: emptyModal } as never);
   mockedMonthCons.mockReturnValue(monthConsReturn());
   mockedSummary.mockReturnValue(summaryReturn());
});


// read the summary received by MonthlyResume
const currentSummary = () =>
   JSON.parse(screen.getByTestId('resume_summary').textContent ?? '');


// click on MonthlyResume navigation
const clickResume = (button: 'prev' | 'next') => {
   fireEvent.click(screen.getByRole('button', { name: button }));
};


// tests
describe('Dashboard tests', () => {

   // show display
   test('should display dashboard page with mocked components', () => {
      render(<Dashboard />);

      expect(screen.getByTestId('dashboard')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
      expect(screen.getByTestId('mock_monthly_resume')).toBeVisible();
      expect(screen.getByTestId('mock_total_usage')).toBeVisible();
   });


   // tariffs and consumption data
   test('should display tariffs and monthly records', () => {
      const { container } = render(<Dashboard />);

      expect(container).toHaveTextContent('R$ 0.80 /Kwh');
      expect(container).toHaveTextContent('R$ 6.50 /m3');
      expect(container).toHaveTextContent('R$ 8.00 /m3');
      expect(screen.getByText('Janeiro')).toBeInTheDocument();
      expect(screen.getByText('Fevereiro')).toBeInTheDocument();
      expect(screen.getAllByText('2026')).toHaveLength(2);
      expect(screen.getAllByText('150.00 Kwh')).toHaveLength(2);
      expect(screen.getAllByText('12.00 m3')).toHaveLength(2);
      expect(screen.getAllByText('3.60 m3')).toHaveLength(2);
   });


   // totals
   test('should send the consumption totals to TotalUsage', () => {
      render(<Dashboard />);

      expect(screen.getByTestId('mock_total_usage')).toHaveTextContent('300|24|7.2');
   });


   // empty list
   test('should handle an empty consumption list', () => {
      mockedMonthCons.mockReturnValue(
         monthConsReturn({ 
            monthConsList: [], 
            consumptionScore: [] 
         })
      );

      render(<Dashboard />);

      expect(screen.getByTestId('mock_total_usage')).toHaveTextContent('0|0|0');
      expect(screen.queryByText(/^(alto|baixo)$/)).not.toBeInTheDocument();
   });


   // consumption status (limit: > 1 is high)
   test.each([
      { consumption: 0, status: 'baixo' },
      { consumption: 1, status: 'baixo' },
      { consumption: 2, status: 'alto' },
      { consumption: 3, status: 'alto' }
   ])('should display $status status when score is $consumption', ({ consumption, status }) => {
      mockedMonthCons.mockReturnValue(
         monthConsReturn({
            consumptionScore: [{ id: '1', consumption }]
         })
      );

      render(<Dashboard />);

      expect(screen.getByText(/^(alto|baixo)$/)).toHaveTextContent(status);
   });


   // summary navigation
   test('should move between energy, water and gas summaries', () => {
      render(<Dashboard />);

      expect(currentSummary()).toEqual(energy);
      clickResume('next');
      expect(currentSummary()).toEqual(water);
      clickResume('next');
      expect(currentSummary()).toEqual(gas);
      clickResume('prev');
      expect(currentSummary()).toEqual(water);
   });


   // navigation limits
   test('should keep the summary index between 0 and 2', () => {
      render(<Dashboard />);

      clickResume('prev');
      expect(screen.getByTestId('resume_index')).toHaveTextContent('0');

      clickResume('next');
      clickResume('next');
      clickResume('next');
      expect(screen.getByTestId('resume_index')).toHaveTextContent('2');
   });


   // summary fallback
   test('should send an empty summary while there is no data', () => {
      mockedSummary.mockReturnValue(
         summaryReturn({ 
            energySummary: null 
         })
      );

      render(<Dashboard />);

      expect(currentSummary()).toEqual(emptySummary);
      expect(screen.getByTestId('resume_percent')).toHaveTextContent(/^0$/);
   });


   // visual percent limits
   test.each([
      { average: 0, percent: 0 },
      { average: 49, percent: 25 },
      { average: 50, percent: 50 },
      { average: 149, percent: 50 },
      { average: 150, percent: 75 },
      { average: 299, percent: 75 },
      { average: 300, percent: 100 }
   ])('should return $percent% when average is $average', ({ average, percent }) => {
      mockedSummary.mockReturnValue(
         summaryReturn({ 
            energySummary: summary(average) 
         })
      );

      render(<Dashboard />);

      expect(screen.getByTestId('resume_percent')).toHaveTextContent(new RegExp(`^${percent}$`));
   });


   // navigation
   test.each([
      { testId: 'insights_btt', route: '/insights' },
      { testId: 'consumptions_btt', route: '/consumosMensais' }
   ])('should navigate to $route on $testId click', ({ testId, route }) => {
      render(<Dashboard />);

      fireEvent.click(screen.getByTestId(testId));

      expect(navigateMock).toHaveBeenCalledWith(route);
   });


   // hooks advices
   test.each([
      'tariffs', 'consumption', 'summary'
   ])('should display $source advice modal', (source) => {
      const msg = `Erro em ${source}`;
      if (source === 'tariffs') mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: adviceModal(msg) } as never);
      if (source === 'consumption') mockedMonthCons.mockReturnValue(monthConsReturn({ monthConsAdvice: adviceModal(msg) }));
      if (source === 'summary') mockedSummary.mockReturnValue(summaryReturn({ monthConsSummaryAdvice: adviceModal(msg) }));

      render(<Dashboard />);

      expect(screen.getByText(msg)).toBeInTheDocument();
   });


   // advice priority
   test('should prioritize tariffs, then consumption, then summary advice', () => {
      mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: adviceModal('Erro tarifas') } as never);
      mockedMonthCons.mockReturnValue(monthConsReturn({ monthConsAdvice: adviceModal('Erro consumo') }));
      mockedSummary.mockReturnValue(summaryReturn({ monthConsSummaryAdvice: adviceModal('Erro resumo') }));

      const { rerender } = render(<Dashboard />);

      expect(screen.getByText('Erro tarifas')).toBeInTheDocument();
      expect(screen.queryByText('Erro consumo')).not.toBeInTheDocument();

      mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: emptyModal } as never);
      rerender(<Dashboard />);

      expect(screen.getByText('Erro consumo')).toBeInTheDocument();
      expect(screen.queryByText('Erro resumo')).not.toBeInTheDocument();
   });

});