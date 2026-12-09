
// import css
import '@root/App.css';

// import hooks
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// import pages
import SignIn from '@pages/Signin';
import NotFound from '@pages/NotFound';
import Dashboard from '@pages/Dashboard';

import Tariffs from '@pages/Tariffs';
import Simulations from '@pages/Simulations';
import MonthlyConsumption from '@pages/MonthlyConsumption';
import AiInsight from '@pages/AiInsight';
import ExportHistory from '@pages/ExportHistory';
import UserData from '@pages/UserData';


// app
function App() {
   return (
      <div className='app'>
         <BrowserRouter>
            <Routes>
               {/* pages */}
               <Route path='/registro' element={ <SignIn /> } />
               <Route path='/' element={ <Dashboard /> } />
               <Route path='/tarifas' element={ <Tariffs /> } />
               <Route path='/consumosMensais' element={ <MonthlyConsumption /> } />
               <Route path='/simulacoes' element={ <Simulations /> } />
               <Route path='/insights' element={ <AiInsight /> } />
               <Route path='/historico' element={ <ExportHistory /> } />
               <Route path='/usuario' element={ <UserData /> } />

               {/* not found page */}
               <Route path='*' element={ <NotFound /> } />
            </Routes>
         </BrowserRouter>
      </div>
   );
};

export default App;