import {BrowserRouter, Routes, Route} from 'react-router-dom';
import {AuthProvider} from './context/AuthContext';
import {AsignaturaProvider} from './context/AsignaturaContext';
import { HorarioProvider } from './context/HorarioContext';

import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AsignaturasIndex from "./pages/Asignaturas/Index.jsx";
import HorariosIndex from "./pages/Horarios/Index.jsx";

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
              {/* Ruras de usuario */}
              <Route path='/' element={<h1>Home page</h1>}/>
              <Route path='/login' element={<LoginPage/>}/>
              <Route path='/register' element={<RegisterPage/>}/>

              {/* Ruras de tareas */}
              <Route path='/tasks' element={<h1>Tasks page</h1>}/>
              <Route path='/add-task' element={<h1>New taks</h1>}/>
              <Route path='/tasks/:id' element={<h1>Home page</h1>}/>
              <Route path='/profile' element={<h1>Profile</h1>}/>

              {/* Ruras de asignaturas */}
              <Route path='/asignaturas' element={<AsignaturasIndex/>}/>

              {/* Ruras de horarios */}
              <Route path='/horarios' element={<HorariosIndex/>}/>

            </Routes>
          </BrowserRouter>
        </HorarioProvider> 
      </AsignaturaProvider>
    </AuthProvider>
  )
}

export default App
