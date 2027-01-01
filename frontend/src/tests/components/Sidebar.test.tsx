
// imports
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { useContext } from 'react';

// import components
import Sidebar from '@components/Sidebar';

// import contexts
import { LoadingContext } from '@contexts/Loading/Loading.context';


// utils
const navigateMock = vi.fn();
let pathname = '/';
let loading = false;
const routes = [
   { label: 'Dashboard', path: '/' },
   { label: 'Tarifas', path: '/tarifas' },
   { label: 'Meses de consumo', path: '/consumosMensais' },
   { label: 'Simulações', path: '/simulacoes' },
   { label: 'Sustentabilidade', path: '/insights' },
   { label: 'Histórico', path: '/historico' },
];


// react router dom - mocks
vi.mock('react-router-dom', () => ({
   useNavigate: () => navigateMock,
   useLocation: () => ({ pathname }),
}));


// use context - mock
vi.mock('react', async () => {
   const actual = await vi.importActual<typeof import('react')>('react');
   return { ...actual, useContext: vi.fn() };
});
const mockedUseContext = vi.mocked(useContext);


// before each test
beforeEach(() => {
   navigateMock.mockReset();
   pathname = '/';
   loading = false;

   mockedUseContext.mockImplementation((ctx) => 
      ctx === LoadingContext ? { loading } : undefined
   );
});


// tests
describe('Sidebar tests', () => {

   // show display
   test('should display sidebar', () => {
      render(<Sidebar />);

      expect(screen.getByTestId('sidebar')).toBeVisible();
   });


   // buttons redirects
   test.each(routes)('should redirects to $path on "$label" click', ({ label, path }) => {
      render(<Sidebar />);

      fireEvent.click(screen.getByText(label));

      expect(navigateMock).toHaveBeenCalledTimes(1);
      expect(navigateMock).toHaveBeenCalledWith(path);
   });


   // buttons active style
   test.each(routes)('should marks "$label" as active on $path', ({ label, path }) => {
      pathname = path;
      render(<Sidebar />);

      expect(screen.getByText(label).className).toMatch(/active/);
   });


   // loading true
   test('should not navigate when loading is true', () => {
      loading = true;
      render(<Sidebar />);

      fireEvent.click(screen.getByText('Dashboard'));

      expect(navigateMock).not.toHaveBeenCalled();
   });

});