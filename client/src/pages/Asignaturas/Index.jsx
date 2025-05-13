import React, { useContext, useEffect } from 'react';
import {Link, useNavigate} from 'react-router-dom';

import { AsignaturaContext } from '../../context/AsignaturaContext';

function AsignaturasIndex() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);

  const navigate = useNavigate(); 
  
  useEffect(() => {
    cargarAsignaturas();
  }, []);

  return (
    <div className="contenedor-principal-asignaturas">

      <div className='cabecera-asignaturas'>
      
        <div className='enlaces'>
          <Link to="/horarios" className="enlace-individual">
              Tus horarios
          </Link>  

          <button onClick={() => navigate(-1)} className="enlace-individual">
            Volver atrás
          </button>
        </div>

        <div className='titulo-vista-asignaturas'>
          <h1>Lista de Asignaturas</h1>
        </div>
        
      </div>

      
      <div className='lista-asignaturas'>
          {asignaturas.map((asignatura) => (
            <div key={asignatura._id} className="caja-asignatura">
              <div className='titulo-asignatura'>
                <strong>{asignatura.nombre}</strong>
              </div>
              <div className='etiquetas-asignatura'>


                <div className='etiqueta-asignatura'>
                  <div className='texto-etiqueta-asignatura'>
                    Curso {asignatura.curso}
                  </div>
                </div>

                <div className='etiqueta-asignatura'>
                  <div className='texto-etiqueta-asignatura'>
                    Cuatri {asignatura.cuatrimestre}
                  </div>
                </div>

                <div className='etiqueta-asignatura'>
                  <div className='texto-etiqueta-asignatura'>
                    Dificultad {asignatura.dificultad} / 5
                  </div>
                </div>


              </div>
              <div className='horario-asignatura'>
                {asignatura.nombre}
              </div>

            </div>
          ))}
      </div>

    </div>
  );
}

export default AsignaturasIndex;
  