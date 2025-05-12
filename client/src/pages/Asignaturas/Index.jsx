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
              <div className='caja-asignatura'>
                <strong>{asignatura.nombre}</strong> - {asignatura.creditos} créditos
              </div>
            </div>
          ))}
      </div>

    </div>
  );
}

export default AsignaturasIndex;
  