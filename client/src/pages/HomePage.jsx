import React, { useContext, useEffect } from 'react';
import {Link, useNavigate} from 'react-router-dom';


function HomePage(){
    
    const navigate = useNavigate(); 

    return (
    <div className='cabecera-asignaturas'>
      
        <div className='enlaces'>

            <Link to="/register" className="enlace-individual">
                Registrarte
            </Link>  

            <Link to="/login" className="enlace-individual">
                Inicio de sesión
            </Link>  

            <Link to="/horarios" className="enlace-individual">
                Tus horarios
            </Link>  

            <Link to="/asignaturas" className="enlace-individual">
                Asignaturas
            </Link>  
        </div>

    </div>

    )
}

export default HomePage