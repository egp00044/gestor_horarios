import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Importar useNavigate

import { HorarioContext } from '../../context/HorarioContext';

function HorariosIndex() {
  const { horarios, cargarHorarios } = useContext(HorarioContext);

  const navigate = useNavigate(); // Usar useNavigate para obtener la función de navegación

  useEffect(() => {
    cargarHorarios(); // Cargar los horarios
  }, []);

  return (
   <div>
    <p> hola </p>
  
    <div>
      {horarios && horarios.map((horario) => (
        <div key={horario._id}>
          <div>
            <strong>{horario.nombre}</strong>
          </div>
        </div>
      ))}
    </div>
     </div>
  );
}

export default HorariosIndex;
