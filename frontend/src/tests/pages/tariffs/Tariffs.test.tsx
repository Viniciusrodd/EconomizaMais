
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test } from 'vitest';
import { useContext } from 'react';

// import pages
import Tariffs from '@pages/tariffs/Tariffs';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import hooks
import useTariffs from '@hooks/tariffs/useTariffs';


// utils
const navigateMock = vi.fn();
const setLoadingMock = vi.fn();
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


// tests
describe('Tariffs tests', () => {

   // show display
   test('should display Tariffs page with mocked components', () => {
      render(<Tariffs />);

      expect(screen.getByTestId('tariffs')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // cards data
   test('should display tariffs and last update', () => {
      const { container } = render(<Tariffs />);

      expect(container).toHaveTextContent('R$ 0.80 /Kwh');
      expect(container).toHaveTextContent('R$ 6.50 /m3');
      expect(container).toHaveTextContent('R$ 8.00 /m3');
      expect(screen.getAllByText('20/02/2026', { exact: false })).toHaveLength(3);
   });


   // loading state
   test('should display Loading instead of edit button', () => {
      loading = true;
      render(<Tariffs />);

      expect(screen.queryByRole('button', { name: /Editar tarifas/ })).not.toBeInTheDocument();
   });


   // navigation
   test('should navigate on edit click', () => {
      render(<Tariffs />);

      fireEvent.click(screen.getByRole('button', { name: /Editar tarifas/ }));

      expect(navigateMock).toHaveBeenCalledWith('/tarifas/edicao');
   });


   // hooks advices
   test('should display tariffs advice modal', () => {
      mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: adviceModal('Erro em tarifas') } as never);

      render(<Tariffs />);

      expect(screen.getByText('Erro em tarifas')).toBeInTheDocument();
   });

});