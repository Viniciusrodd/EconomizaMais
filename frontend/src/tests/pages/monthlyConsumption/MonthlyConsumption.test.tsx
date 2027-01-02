
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import MonthlyConsumption from '@pages/monthlyConsumption/MonthlyConsumption';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { monthlyConsumptionService } from '@services/MonthlyConsumption.service';

// import hooks
import useTariffs from '@hooks/tariffs/useTariffs';
import useMonthConsumptions from '@hooks/monthlyConsumption/useMonthConsumptions';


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
const setMonthConsListMock = vi.fn();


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
      deleteMonthConsService: vi.fn()
   }
}));
const mockedDelete = vi.mocked(monthlyConsumptionService.deleteMonthConsService);


// hooks mocks
vi.mock('@hooks/tariffs/useTariffs', () => ({ default: vi.fn() }));
vi.mock('@hooks/monthlyConsumption/useMonthConsumptions', () => ({ default: vi.fn() }));
const mockedTariffs = vi.mocked(useTariffs);
const mockedMonthCons = vi.mocked(useMonthConsumptions);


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
   created_at: new Date(), updated_at: new Date()
};
const month = (id: string, m: number, energy = 150, water = 12, gas = 5.2) => ({
   id, year: 2026, month: m, energy_kwh: energy, water_m3: water, gas_m3: gas,
   created_at: new Date(), updated_at: new Date()
});
const list = [ month('a', 3), month('b', 11, 200, 20, 10) ];
const placeholder = { ...month('', 0, 0, 0, 0), year: 0 };

const monthConsReturn = (monthConsList = list, monthConsAdvice = emptyModal) => ({
   monthConsList, setMonthConsList: setMonthConsListMock, monthConsAdvice
}) as never;


// before each test
beforeEach(() => {
   vi.resetAllMocks();
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
      return undefined;
   });
   mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: emptyModal } as never);
   mockedMonthCons.mockReturnValue(monthConsReturn());
});


// after each test
afterEach(() => {
   vi.useRealTimers();
});


// current month title
const title = () => screen.getByRole('heading', { name: /Mês de consumo -/ });


// open delete modal and confirm it
const confirmDelete = async () => {
   fireEvent.click(screen.getByRole('button', { name: /Excluir consumo/ }));

   await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Tenho certeza' }));
   });
};


// successful delete, including the 4s timer
const deleteAndWait = async () => {
   vi.useFakeTimers();
   mockedDelete.mockResolvedValue(
      apiResponse(
         true, 
         null, 
         ''
      ) as never
   );

   render(<MonthlyConsumption />);
   await confirmDelete();

   expect(screen.getByText('Mês de consumo deletado com sucesso')).toBeInTheDocument();
   expect(setMonthConsListMock).not.toHaveBeenCalled();

   await act(async () => { vi.advanceTimersByTime(4000); });
};


// tests
describe('MonthlyConsumption tests', () => {

   // show display
   test('should display MonthlyConsumption page with mocked components', () => {
      render(<MonthlyConsumption />);

      expect(screen.getByTestId('monthly_consumption')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // month data and costs
   test('should display consumption, tariffs and costs of the month', () => {
      const { container } = render(<MonthlyConsumption />);

      expect(title()).toHaveTextContent('03/2026');
      expect(container).toHaveTextContent('Custo total: R$ 239.60');
      expect(screen.getAllByText('R$ 120.00')).toHaveLength(2);
      expect(screen.getAllByText('R$ 78.00')).toHaveLength(2);
      expect(screen.getAllByText('R$ 41.60')).toHaveLength(2);
      expect(screen.getAllByText('150.00 Kwh')).toHaveLength(2);
      expect(container).toHaveTextContent('R$ 0.80/ Kwh');
   });


   // carousel and limits
   test('should move between months without passing the limits', () => {
      render(<MonthlyConsumption />);

      fireEvent.click(screen.getByTestId('prev_btt'));
      expect(title()).toHaveTextContent('03/2026');

      fireEvent.click(screen.getByTestId('next_btt'));
      fireEvent.click(screen.getByTestId('next_btt'));
      expect(title()).toHaveTextContent('11/2026');

      fireEvent.click(screen.getByTestId('prev_btt'));
      expect(title()).toHaveTextContent('03/2026');
   });


   // single month
   test('should hide the carousel buttons with a single month', () => {
      mockedMonthCons.mockReturnValue(monthConsReturn([ month('a', 3) ]));

      render(<MonthlyConsumption />);

      expect(screen.queryByTestId('prev_btt')).not.toBeInTheDocument();
      expect(screen.queryByTestId('next_btt')).not.toBeInTheDocument();
   });


   // no data
   test('should display only the create button without consumption', () => {
      mockedMonthCons.mockReturnValue(monthConsReturn([ placeholder ]));

      render(<MonthlyConsumption />);

      expect(screen.getByRole('button', { name: /Criar consumo/ })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Editar consumo/ })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Excluir consumo/ })).not.toBeInTheDocument();
   });


   // bars width
   test.each([
      { bar: 'energy', value: 0, width: 0 },
      { bar: 'energy', value: 49, width: 30 },
      { bar: 'energy', value: 50, width: 55 },
      { bar: 'energy', value: 100, width: 75 },
      { bar: 'energy', value: 200, width: 90 },
      { bar: 'water', value: 0, width: 0 },
      { bar: 'water', value: 9, width: 15 },
      { bar: 'water', value: 10, width: 35 },
      { bar: 'water', value: 20, width: 55 },
      { bar: 'water', value: 30, width: 90 },
      { bar: 'gas', value: 0, width: 0 },
      { bar: 'gas', value: 9, width: 15 },
      { bar: 'gas', value: 10, width: 35 },
      { bar: 'gas', value: 20, width: 55 },
      { bar: 'gas', value: 30, width: 90 }
   ])('should set $bar bar to $width% when value is $value', ({ bar, value, width }) => {
      const values = { energy: 0, water: 0, gas: 0, [bar]: value };
      
      mockedMonthCons.mockReturnValue(monthConsReturn([
         month('a', 3, values.energy, values.water, values.gas)
      ]));

      render(<MonthlyConsumption />);

      expect(screen.getByTestId(`${bar}_bar`).style.width).toBe(`${width}%`);
   });


   // loading state
   test('should display Loading instead of action buttons', () => {
      loading = true;
      render(<MonthlyConsumption />);

      expect(screen.queryByRole('button', { name: /Criar consumo/ })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Excluir consumo/ })).not.toBeInTheDocument();
   });


   // navigation
   test.each([
      { button: 'Criar consumo', route: '/consumosMensais/criacao' },
      { button: 'Editar consumo', route: '/consumosMensais/edicao/a' }
   ])('should navigate on $button click', ({ button, route }) => {
      render(<MonthlyConsumption />);

      fireEvent.click(screen.getByRole('button', { name: new RegExp(button) }));

      expect(navigateMock).toHaveBeenCalledWith(route);
   });


   // hooks advices
   test.each([
      'tariffs', 'consumption'
   ])('should display %s advice modal', (source) => {
      const msg = `Erro em ${source}`;
      if (source === 'tariffs') mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: adviceModal(msg) } as never);
      if (source === 'consumption') mockedMonthCons.mockReturnValue(monthConsReturn(list, adviceModal(msg)));

      render(<MonthlyConsumption />);

      expect(screen.getByText(msg)).toBeInTheDocument();
   });


   // cancel delete
   test('should close the confirmation without deleting', () => {
      render(<MonthlyConsumption />);

      fireEvent.click(screen.getByRole('button', { name: /Excluir consumo/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));

      expect(screen.queryByText(/Tem certeza que deseja/)).not.toBeInTheDocument();
      expect(mockedDelete).not.toHaveBeenCalled();
   });


   // successful delete
   test('should delete the month and remove it from the list after 4s', async () => {
      await deleteAndWait();

      expect(mockedDelete).toHaveBeenCalledWith('a');
      expect(screen.queryByText('Mês de consumo deletado com sucesso')).not.toBeInTheDocument();

      // run the updater sent to setMonthConsList
      const updater = setMonthConsListMock.mock.calls[0][0];
      expect(updater(list)).toEqual([ list[1] ]);
   });


   // delete last month
   test('should set an empty month after deleting the last one', async () => {
      mockedMonthCons.mockReturnValue(monthConsReturn([ month('a', 3) ]));

      await deleteAndWait();

      expect(setMonthConsListMock).toHaveBeenCalledWith([
         expect.objectContaining({ id: '', year: 0, month: 0, energy_kwh: 0 })
      ]);
   });


   // failed delete + close modal
   test('should open error modal when delete fails and close it', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedDelete.mockResolvedValue(
         apiResponse(
            false, 
            null, 
            'Falha ao deletar'
         ) as never
      );

      render(<MonthlyConsumption />);
      await confirmDelete();

      expect(screen.getByText(/Falha ao deletar/)).toBeInTheDocument();
      expect(setMonthConsListMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

      expect(screen.queryByText(/Falha ao deletar/)).not.toBeInTheDocument();
   });

});