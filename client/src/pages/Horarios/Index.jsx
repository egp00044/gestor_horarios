import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; 

import { HorarioContext } from '../../context/HorarioContext';
import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext'; // <- Importamos el hook de auth

function HorariosIndex() {
  const { horarios, cargarHorarios } = useContext(HorarioContext); // Cargo los horarios
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext); // Cargo las asignaturas
  const { itinerarios, cargarItinerarios } = useContext(ItinerarioContext); //Cargo los itinerarios
  const { user, isAuthenticated } = useAuth(); // <- Obtenemos datos del usuario

  const navigate = useNavigate();

    useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login'); // Redirigir si no está autenticado
    } else {
      cargarHorarios();
      cargarAsignaturas();
      cargarItinerarios();
    }
  }, [isAuthenticated]);


  return (
    <div className='contenedor-principal-horario'>

      <div className='enlaces'>
        <Link to="/asignaturas" className="enlace-individual">
            Asignaturas
        </Link>  
      </div>


      <p>Hola, {user?.username || 'Usuario_'}, estos son tus horarios:</p>

      <div className='listado-horarios'>
        {horarios && horarios.filter((horario) => horario.user._id === user.id).map((horario) => (
          <div key={horario._id} className='caja-horario'>

          <div className='cabecera-horario'>
            <strong>{horario.nombre}</strong>
          </div>



          <div className='matriz-horario'>
            {[...Array(10)].map((_, rowIndex) => (
              <div key={rowIndex} className='fila-horario'>
                {[...Array(5)].map((_, colIndex) => (
                  <div key={colIndex} className='celda-horario'>
                    {`Fila ${rowIndex + 1}, Col ${colIndex + 1}`}
                  </div>
                ))}
              </div>
            ))}
          </div>


        </div>
        ))}
      </div>

    </div>
  );
}

export default HorariosIndex;
