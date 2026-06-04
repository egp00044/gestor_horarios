import {BrowserRouter, Routes, Route} from 'react-router-dom';

import AppProviders from './AppProviders';

import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AsignaturasIndex from "./pages/Asignaturas/Index.jsx";
import HorariosIndex from "./pages/Horarios/Index.jsx";
import CrearHorario from "./pages/Horarios/CrearHorario.jsx";
import EditarHorario from "./pages/Horarios/EditarHorario.jsx";
import HomePage from "./pages/HomePage.jsx";
import ProtectedRoute from './ProtectedRoute.jsx';


import "./styles/index.css";
import "./styles/homePage.css";
import "./styles/loginRegister.css";
import "./styles/asignatura.css";
import "./styles/horario.css";

// Multi select 
import 'primereact/resources/themes/lara-light-indigo/theme.css'; // El tema
import 'primereact/resources/primereact.min.css';                // Estilos core
import 'primeicons/primeicons.css';                             // Iconos


function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <Routes>

            {/* Ruras generales de la aplicación */}
            <Route path='/' element={<HomePage/>}/>

            {/* Ruras de usuario */}
            <Route path='/login' element={<LoginPage/>}/>
            <Route path='/register' element={<RegisterPage/>}/>

            {/* Ruras de asignaturas */}
            <Route path='/asignaturas' element={<AsignaturasIndex/>}/>

            {/* --- RUTAS PROTEGIDAS: Solo si están logueados --- */}
            <Route element={<ProtectedRoute/>}>

              {/* Ruras de usuario */}
              <Route path='/profile' element={<h1>Profile</h1>}/>

              {/* Ruras de horarios */}
              <Route path='/horarios' element={<HorariosIndex/>}/>
              <Route path='/crearHorarios' element={<CrearHorario />}/>
              <Route path='/editarHorarios/:id' element={<EditarHorario />}/>

            
            </Route> 

        </Routes>
      </BrowserRouter>
    </AppProviders>
  );
}

export default App;
