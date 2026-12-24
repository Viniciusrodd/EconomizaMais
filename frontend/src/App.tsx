
// import css
import '@root/App.css';

// import hooks
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// import routes
import PublicRoutes from '@routes/PublicRoutes';
import ProtectedRoutes from '@routes/ProtectedRoutes';

// import pages
import Register from '@pages/Register';
import NotFound from '@pages/NotFound';
import Dashboard from '@pages/Dashboard';
import Tariffs from '@pages/tariffs/Tariffs';
import CreateTariffs from '@pages/tariffs/CreateTariffs';
import EditTariffs from '@pages/tariffs/EditTariffs';
import Simulations from '@pages/simulations/Simulations';
import CreateSimulations from '@pages/simulations/CreateSimulations';
import MonthlyConsumption from '@pages/monthlyConsumption/MonthlyConsumption';
import CreateInsights from '@pages/insights/CreateInsights';
import Insights from '@pages/insights/Insights';
import Historic from '@pages/Historic';
import UserData from '@pages/UserData';
import CreateConsumption from '@pages/monthlyConsumption/CreateConsumption';
import EditConsumption from '@pages/monthlyConsumption/EditConsumption';


// app
function App() {
   return (
      <div className='app'>
         <BrowserRouter>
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
         </BrowserRouter>
      </div>
   );
};

export default App;