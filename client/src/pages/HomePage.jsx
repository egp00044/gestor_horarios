import React, { useContext, useEffect } from 'react';
import {Link, useNavigate} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

function HomePage(){
    const { isAuthenticated, loading, user , logout} = useAuth();

    // BLOQUEO ESENCIAL: Si está verificando el token, no renderices nada (o un spinner)
    if (loading) return null;

    return (
        <div className='home-page'>

          <div className='navbar'>
            
            <div className='navbar-logo'>
              <Link to="/" className="enlace-individual">Inicio</Link>  
            </div>

            <div className='navbar-enlaces'>
              {!isAuthenticated ? (
                <>
                  <Link to="/login" className="enlace-individual">
                    Inicio de sesión
                  </Link>
  
                  <Link to="/register" className="enlace-individual">
                    Registrarte
                  </Link>
                </>
              ) : (
                  <> 
                    {/* Usamos un Link pero capturamos el click para ejecutar la lógica */}
                    <Link to="/" className="enlace-individual" 
                      onClick={() => {
                        logout();
                      }}
                    >
                      Cerrar sesión 
                    </Link>
                  </>
              )}
            </div>


          </div>

          <div className='body-home-page'>
            <div className='enlaces'>
        
            
              <Link to="/horarios" className="enlace-individual">
                  Ver horarios
              </Link>  

              
              <Link to="/crearHorarios" className="enlace-individual">
                Crear un nuevo horario
              </Link> 

              <Link to="/asignaturas" className="enlace-individual">
                Ver listado a signaturas 
              </Link> 


            </div>
          </div>


        </div>
    );
}

export default HomePage