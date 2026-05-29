import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  return(

    <div className='navbar'>
        <div className='navbar-nombre-app'>
            <Link to="/" className="nombre-app">APRUFF</Link>
        </div>

        <div className='navbar-enlaces'>
            {!isAuthenticated ? (
            <>
                <Link to="/login" className="enlace-nabvar">
                Inicio de sesión
                </Link>

                <Link to="/register" className="enlace-nabvar">
                Registrarte
                </Link>
            </>
            ) : (
                <> 
                {/* Usamos un Link pero capturamos el click para ejecutar la lógica */}
                <Link to="/" className="enlace-nabvar" 
                    onClick={() => {
                    logout();
                    }}
                >
                    Perfil 
                </Link>
                </>
            )}
        </div>

    </div>

  );
}

export default Navbar; 