
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, vi, beforeEach, test, afterEach } from 'vitest';
import { act, useContext } from 'react';

// import pages
import Historic from '@pages/Historic';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';

// import services
import { exportHistoryService } from '@services/ExportHistory.service';

// import hooks
import useUserData from '@hooks/historic/useUserData';
import useTariffs from '@hooks/tariffs/useTariffs';
import useMonthConsumptions from '@hooks/dashboard/useMonthConsumptions';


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


// export history service - mock
vi.mock('@services/ExportHistory.service', () => ({
   exportHistoryService: {
      createHistoryService: vi.fn(),
      getHistoricService: vi.fn(),
      downloadPdfService: vi.fn()
   }
}));
const mockedCreate = vi.mocked(exportHistoryService.createHistoryService);
const mockedGet = vi.mocked(exportHistoryService.getHistoricService);
const mockedDownload = vi.mocked(exportHistoryService.downloadPdfService);


// hooks mocks
vi.mock('@hooks/historic/useUserData', () => ({ default: vi.fn() }));
vi.mock('@hooks/tariffs/useTariffs', () => ({ default: vi.fn() }));
vi.mock('@hooks/dashboard/useMonthConsumptions', () => ({ default: vi.fn() }));
const mockedUserData = vi.mocked(useUserData);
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
const user = {
   id: '1', name: 'Vinícius', residence_name: 'Casa', number_of_residents: 3,
   created_at: new Date(2026, 0, 15), updated_at: new Date(2026, 1, 20)
};
const tariffs = {
   id: '1', energy_tariff: 0.8, water_tariff: 6.5, gas_tariff: 8,
   created_at: new Date(), updated_at: new Date()
};
const month = (m: number) => ({
   id: `${m}`, year: 2026, month: m, energy_kwh: 150, water_m3: 12, gas_m3: 3.6,
   created_at: new Date(), updated_at: new Date()
});


// before each test
beforeEach(() => {
   vi.resetAllMocks();
   loading = false;

   mockedUseContext.mockImplementation((ctx) => {
      if (ctx === LoadingContext) return { loading, setLoading: setLoadingMock };
         return undefined;
      });
      mockedUserData.mockReturnValue({ user, userAdvice: emptyModal });
      mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: emptyModal });
      mockedMonthCons.mockReturnValue({
         monthConsList: [month(1), month(2)], consumptionScore: [], monthConsAdvice: emptyModal
      });
});


// after each test
afterEach(() => {
   vi.useRealTimers();
});


// click on download button and wait the promises
const clickDownload = async () => {
   await act(async () => {
      fireEvent.click(screen.getByTestId('download_btt'));
   });
};


// successful download flow
const mockSuccessDownloadFlow = () => {
   mockedCreate.mockResolvedValue(
      apiResponse(true, { id: 'pdf-1' }, '') as never
   );
   mockedGet.mockResolvedValue(
      apiResponse(true, { id: 'history-1' }, '') as never
   );
   mockedDownload.mockResolvedValue(undefined);
};


// tests
describe('Historic tests', () => {

   // show display
   test('should display historic page with mocked components', () => {
      render(<Historic />);

      expect(screen.getByTestId('historic')).toBeVisible();
      expect(screen.getByTestId('mock_navbar')).toBeVisible();
      expect(screen.getByTestId('mock_sidebar')).toBeVisible();
   });


   // cards data
   test('should display user, tariffs and consumption data', () => {
      const { container } = render(<Historic />);

      expect(container).toHaveTextContent('Usuário: Vinícius');
      expect(container).toHaveTextContent('Criado em: 15/01/2026');
      expect(container).toHaveTextContent('Última atualização: 20/02/2026');
      expect(container).toHaveTextContent('Energia: R$ 0.80 /Kwh');
      expect(container).toHaveTextContent('Água: R$ 6.50 /m3');
      expect(container).toHaveTextContent('Gás: R$ 8.00 /m3');
      expect(container).toHaveTextContent('Total: 2 meses registrados');
      expect(container).toHaveTextContent('Último mês registrado: 2/2026');
   });


   // loading state
   test('should display Loading instead of download button', () => {
      loading = true;
      render(<Historic />);

      expect(screen.queryByRole('button', { name: /Baixar histórico/ })).not.toBeInTheDocument();
   });


   // navigation
   test.each([
      ['Conferir dados', '/usuario'],
      ['Conferir tarifas', '/tarifas'],
      ['Conferir consumo', '/consumosMensais']
   ])('should navigate on $button click', (button, route) => {
      render(<Historic />);

      fireEvent.click(screen.getByRole('button', { name: button }));

      expect(navigateMock).toHaveBeenCalledWith(route);
   });


   // hooks advices
   test.each([
      'user', 'tariffs', 'consumption'
   ])('should display $source advice modal', (source) => {
      const msg = `Erro em ${source}`;
      if (source === 'user') mockedUserData.mockReturnValue({ user, userAdvice: adviceModal(msg) });
      if (source === 'tariffs') mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: adviceModal(msg) });
      if (source === 'consumption') mockedMonthCons.mockReturnValue({
         monthConsList: [month(1)], consumptionScore: [], monthConsAdvice: adviceModal(msg)
      });

      render(<Historic />);

      expect(screen.getByText(msg)).toBeInTheDocument();
   });


   // advice priority
   test('should prioritize user advice over other advices', () => {
      mockedUserData.mockReturnValue({ user, userAdvice: adviceModal('Erro usuário') });
      mockedTariffs.mockReturnValue({ tariffs, tariffsAdvice: adviceModal('Erro tarifas') });

      render(<Historic />);

      expect(screen.getByText('Erro usuário')).toBeInTheDocument();
      expect(screen.queryByText('Erro tarifas')).not.toBeInTheDocument();
   });


   // successful download
   test('should download pdf, show success modal and close it after 4s', async () => {
      vi.useFakeTimers();

      mockSuccessDownloadFlow();

      render(<Historic />);
      await clickDownload();

      expect(setLoadingMock).toHaveBeenCalledWith(true);
      expect(mockedDownload).toHaveBeenCalledWith('history-1');
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
      expect(screen.getByText('Sucesso ✔️')).toBeInTheDocument();

      act(() => { vi.advanceTimersByTime(4000); });

      expect(screen.queryByText('Sucesso ✔️')).not.toBeInTheDocument();
   });


   // failed creation
   test('should open error modal when pdf creation fails', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockedCreate.mockResolvedValue(
         apiResponse(false, null, 'Erro') as never
      );

      render(<Historic />);
      await clickDownload();

      expect(screen.getByText(/Erro ao criar o PDF/)).toBeInTheDocument();
      expect(mockedGet).not.toHaveBeenCalled();
      expect(mockedDownload).not.toHaveBeenCalled();
      expect(setLoadingMock).toHaveBeenLastCalledWith(false);
   });


   // failed get history
   test('should open error modal when get history fails', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockSuccessDownloadFlow();
      mockedGet.mockResolvedValue(
         apiResponse(false, null, 'Erro') as never
      );

      render(<Historic />);
      await clickDownload();

      expect(screen.getByText(/Erro ao buscar histórico/)).toBeInTheDocument();
      expect(mockedDownload).not.toHaveBeenCalled();
   });


   // failed download without error message + close modal
   test('should show default message on undefined error and close modal', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockSuccessDownloadFlow();
      mockedDownload.mockRejectedValue(undefined);

      render(<Historic />);
      await clickDownload();

      expect(screen.getByText(/Erro ao gerar PDF do histórico/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

      expect(screen.queryByText(/Erro ao gerar PDF do histórico/)).not.toBeInTheDocument();
   });

});