import React, { useContext, useEffect } from 'react';
import {Link, useNavigate} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

function HomePage(){
    const { isAuthenticated, loading, user } = useAuth();

    // BLOQUEO ESENCIAL: Si está verificando el token, no renderices nada (o un spinner)
    if (loading) return null;

    return (
        <div className='cabecera-asignaturas'>
            <div className='enlaces'>
                {!isAuthenticated ? (
                    <>
                        <Link to="/register" className="enlace-individual">Registrarte</Link>
                        <Link to="/login" className="enlace-individual">Inicio de sesión</Link>
                    </>
                ) : (
                    <span className="enlace-individual">Hola, {user.username}</span>
                )}
                {/* ... resto de links */}
            </div>
        </div>
    );
}

export default HomePage