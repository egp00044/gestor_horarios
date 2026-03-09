import { useAuth } from './context/AuthContext';
import {Navigate, Outlet, useLocation} from 'react-router-dom';

function ProtectedRoute(){
    const{user, isAuthenticated , loading} = useAuth();
    const location = useLocation(); // Capturar la URL actual

    // 1. MIENTRAS esté cargando la verificación del token, NO HACEMOS NADA.
    // Mostramos un spinner o simplemente nada para mantener al usuario en la URL actual.
    if (loading) return (
    <div className="spinner-container">
        <div className="loader"></div> 
    </div>
    );


    console.log("ruta actual: ", location);

    // 2. Enviar la ruta actual en el estado de la navegación
    if (!isAuthenticated) {
        return <Navigate to='/login' state={{ from: location }} replace />;
    }



    // 3. Si está autenticado, dejamos que vea la página (el Outlet).
    return (<Outlet/>)
}
export default ProtectedRoute