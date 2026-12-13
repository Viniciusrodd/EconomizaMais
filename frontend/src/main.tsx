
// imports
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import 'material-symbols/outlined.css';

// import providers
import { LoadingProvider } from '@contexts/Loading/Loading.provider.tsx'
import { AuthUserProvider } from '@contexts/AuthUser/AuthUser.provider.tsx';


// render
createRoot(document.getElementById('root')!).render(
   <StrictMode>
      <LoadingProvider>
         <AuthUserProvider>
            <App />
         </AuthUserProvider>
      </LoadingProvider>
   </StrictMode>,
);