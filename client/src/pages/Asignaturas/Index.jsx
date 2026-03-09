import React, { useContext, useEffect } from 'react';
import { Link, useNavigate} from 'react-router-dom';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';

function AsignaturasIndex() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext); // Cargo las asignaturas
  const { itinerarios, cargarItinerarios } = useContext(ItinerarioContext); //Cargo los itinerarios
  const { user, isAuthenticated, logout } = useAuth(); // cargo el usuario registrado si lo estuviera
  
  const navigate = useNavigate(); 
  
  useEffect(() => {
    cargarAsignaturas();
    cargarItinerarios();
  }, []);

  return (
    <div className="contenedor-principal-asignaturas">

      <div className='cabecera-asignaturas'>
      
        <div className='enlaces-asignaturas'>

          <Link to="/" className="enlace-individual">
              Inicio
          </Link>  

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
                          <button 
                            onClick={() => logout()} 
                            className="enlace-individual"
                          >
                            Cerrar sesión 
                          </button>
                        </>
                    )}


          <Link to="/horarios" className="enlace-individual">
            Ver horarios
          </Link>  

          
          <Link to="/crearHorarios" className="enlace-individual">
            Crear un nuevo horario
          </Link> 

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
                {(() => {
                  // 1. Filtramos todos los itinerarios de esta asignatura específica
                  const misItinerarios = itinerarios.filter(
                    (it) => (it.asignatura?._id || it.asignatura) === asignatura._id
                  );

                  if (misItinerarios.length === 0) {
                    return <p className='texto_itinerario_asignatura'>No se han encontrado horarios</p>;
                  }

                  // 2. Función ayudante para formatear el texto de cada modalidad
                  const formatearModalidad = (modalidad) => {
                    const filtrados = misItinerarios.filter(it => it.modalidad === modalidad);
                    if (filtrados.length === 0) return null;

                    // CQUITAR LOS ESTILOS DE LA VISTA !!!!!!!
                    return (
                      <div key={modalidad} style={{ marginBottom: '8px' }}>
                        <p style={{ textTransform: 'capitalize', fontWeight: 'bold', margin: 0 }}>
                          {modalidad}:
                        </p>
                        <ul style={{ margin: '4px 0', paddingLeft: '20px', listStyleType: 'disc' }}>
                          {filtrados.map((it, index) => (
                            <li key={index}>
                              {it.dia} ({it.turno}): {it.hora_inicio} - {it.hora_fin} 
                              {it.grupo ? ` [${it.grupo}]` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  };

                  return (
                    <div className="detalle-itinerario">
                      <p><strong>Horarios detallados:</strong></p>
                      {formatearModalidad('teoria')}
                      {formatearModalidad('practicas')}
                    </div>
                  );
                })()}
              </div>
    

            </div>
          ))}
      </div>

    </div>
  );
}

export default AsignaturasIndex;
  