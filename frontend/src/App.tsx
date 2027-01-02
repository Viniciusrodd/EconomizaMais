
// imports
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';

// import styles
import '@root/App.css';

// import routes
import PublicRoutes from '@routes/PublicRoutes';
import ProtectedRoutes from '@routes/ProtectedRoutes';

// import components
import Loading from '@components/Loading';

// import public pages
const Register = lazy(() => import('@pages/Register'));
const NotFound = lazy(() => import('@pages/NotFound'));

// import protected pages
const Dashboard = lazy(() => import('@pages/Dashboard'));

const Tariffs = lazy(() => import('@pages/tariffs/Tariffs'));
const CreateTariffs = lazy(() => import('@pages/tariffs/CreateTariffs'));
const EditTariffs = lazy(() => import('@pages/tariffs/EditTariffs'));

const MonthlyConsumption = lazy(() => import('@pages/monthlyConsumption/MonthlyConsumption'));
const CreateConsumption = lazy(() => import('@pages/monthlyConsumption/CreateConsumption'));
const EditConsumption = lazy(() => import('@pages/monthlyConsumption/EditConsumption'));

const Simulations = lazy(() => import('@pages/simulations/Simulations'));
const CreateSimulations = lazy(() => import('@pages/simulations/CreateSimulations'));

const Insights = lazy(() => import('@pages/insights/Insights'));
const CreateInsights = lazy(() => import('@pages/insights/CreateInsights'));

const Historic = lazy(() => import('@pages/Historic'))
const UserData = lazy(() => import('@pages/UserData'))


// app
function App() {
   return (
      <div className='app'>
         <BrowserRouter>
            <Suspense fallback={ <Loading /> }>
               <Routes>
                  {/* public - unauthenticated */}
                  <Route element={ <PublicRoutes /> }>
                     <Route path='/registro' element={ <Register /> } />
                  </Route>

                  {/* protected - authenticated */}
                  <Route element={ <ProtectedRoutes /> }>
                     <Route path='/' element={ <Dashboard /> } />
                     
                     <Route path='/tarifas' element={ <Tariffs /> } />
                     <Route path='/tarifas/criacao' element={ <CreateTariffs /> } />
                     <Route path='/tarifas/edicao' element={ <EditTariffs /> } />
                     
                     <Route path='/consumosMensais' element={ <MonthlyConsumption /> } />
                     <Route path='/consumosMensais/criacao' element={ <CreateConsumption /> } />
                     <Route path='/consumosMensais/edicao/:id' element={ <EditConsumption /> } />
                     
                     <Route path='/simulacoes' element={ <Simulations /> } />
                     <Route path='/simulacoes/criacao' element={ <CreateSimulations /> } />
                     
                     <Route path='/insights' element={ <Insights /> } />
                     <Route path='/insights/criacao' element={ <CreateInsights /> } />
                     
                     <Route path='/historico' element={ <Historic /> } />
                     
                     <Route path='/usuario' element={ <UserData /> } />
                  </Route>

                  {/* not found page */}
                  <Route path='*' element={ <NotFound /> } />
               </Routes>
            </Suspense>
         </BrowserRouter>
      </div>
   );
};

export default App;