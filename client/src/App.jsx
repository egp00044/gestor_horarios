import {BrowserRouter, Routes, Route} from 'react-router-dom';
import {AuthProvider} from './context/AuthContext';
import {AsignaturaProvider} from './context/AsignaturaContext';
import { HorarioProvider } from './context/HorarioContext';

import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AsignaturasIndex from "./pages/Asignaturas/Index.jsx";
import HorariosIndex from "./pages/Horarios/Index.jsx";
import HomePage from "./pages/HomePage.jsx";
import ProtectedRoute from './ProtectedRoute.jsx';

import "./styles/index.css";
import "./styles/loginRegister.css";
import "./styles/asignatura.css";

function App() {
  return (
    <AuthProvider>
      <AsignaturaProvider>
        <HorarioProvider> 
          <BrowserRouter>
            <Routes>
              {/* Ruras de usuario "desprotegidas" */}
              <Route path='/' element={<HomePage/>}/>
              <Route path='/login' element={<LoginPage/>}/>
              <Route path='/register' element={<RegisterPage/>}/>
                <Route path='/asignaturas' element={<AsignaturasIndex/>}/>

              <Route element={<ProtectedRoute/>}> 
                <Route path='/profile' element={<h1>Profile</h1>}/>

                {/* Ruras de asignaturas */}
                <Route path='/asignaturas' element={<AsignaturasIndex/>}/>

                {/* Ruras de horarios */}
                <Route path='/horarios' element={<HorariosIndex/>}/>
            </Route>

            </Routes>
          </BrowserRouter>
        </HorarioProvider> 
      </AsignaturaProvider>
    </AuthProvider>
  )
}

export default App
