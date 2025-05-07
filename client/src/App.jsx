import {BrowserRouter, Routes, Route} from 'react-router-dom';
import {AuthProvider} from './context/AuthContext.jsx';

import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";

import "./styles/index.css";
import "./styles/loginRegister.css";


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<h1>Home page</h1>}/>
          <Route path='/login' element={<LoginPage/>}/>
          <Route path='/register' element={<RegisterPage/>}/>
          <Route path='/tasks' element={<h1>Tasks page</h1>}/>
          <Route path='/add-task' element={<h1>New taks</h1>}/>
          <Route path='/tasks/:id' element={<h1>Home page</h1>}/>
          <Route path='/profile' element={<h1>Profile</h1>}/>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
