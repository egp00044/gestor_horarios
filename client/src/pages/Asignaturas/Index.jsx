import React, { useContext, useEffect } from 'react';
import { Link, useNavigate} from 'react-router-dom';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';

function AsignaturasIndex() {
  // Cargo las asignaturas
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);

  //Cargo los itinerarios
  const { itinerarios, cargarItinerarios } = useContext(ItinerarioContext);

  // cargo el usuario registrado si lo estuviera
  const { user, isAuthenticated, logout } = useAuth();
  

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
                  const teMa = itinerarios.find(
                    (it) =>
                      it.asignatura === asignatura._id &&
                      it.modalidad === 'teoria' &&
                      it.turno === 'mañana'
                  );
                  const teTa = itinerarios.find(
                    (it) =>
                      it.asignatura === asignatura._id &&
                      it.modalidad === 'teoria' &&
                      it.turno === 'tarde'
                  );
                  const prMa = itinerarios.find(
                    (it) =>
                      it.asignatura === asignatura._id &&
                      it.modalidad === 'practicas' &&
                      it.turno === 'mañana'
                  );
                  const prTa = itinerarios.find(
                    (it) => 
                      it.asignatura === asignatura._id &&
                      it.modalidad === 'practicas' &&
                      it.turno === 'tarde'
                  );

                  if (!teMa && !teTa && !prMa && !prTa) return <p className='texto_itinerario_asignatura'>No se han encontrado horarios para esta asignatura</p>;

                  // Construir strings
                  const teoriaTurnos = [teMa && 'Mañanas', teTa && 'Tardes'].filter(Boolean).join(' y ');
                  const practicasTurnos = [prMa && 'Mañanas', prTa && 'Tardes'].filter(Boolean).join(' y ');

                  return (
                    <div>
                      <p><strong>Horario:</strong></p>
                      {teoriaTurnos && <p>Teoría: {teoriaTurnos}</p>}
                      {practicasTurnos && <p>Prácticas: {practicasTurnos}</p>}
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
  