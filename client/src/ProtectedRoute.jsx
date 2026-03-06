import { useAuth } from './context/AuthContext';
import {Navigate, Outlet} from 'react-router-dom';

function ProtectedRoute(){
    const{user, isAuthenticated , loading} = useAuth();

    // 1. MIENTRAS esté cargando la verificación del token, NO HACEMOS NADA.
    // Mostramos un spinner o simplemente nada para mantener al usuario en la URL actual.
    if (loading) return (
    <div className="spinner-container">
        <div className="loader"></div> 
    </div>
    );


    // 2. Si terminó de cargar y NO está autenticado, entonces SÍ lo echamos.
    if(!isAuthenticated) return <Navigate to= '/login' replace/>

    // 3. Si está autenticado, dejamos que vea la página (el Outlet).
    return (<Outlet/>)
}
export default ProtectedRoute