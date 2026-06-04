import React, { useContext, useEffect } from 'react';
import { Link, useNavigate} from 'react-router-dom';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';


  function DetalleItinerario({asignaturaId}) {
    const { cargarItinerariosPorAsignatura } = useContext(ItinerarioContext); 

    useEffect(() => {
      const obtenerDatos = async => {
        const datos = cargarItinerariosPorAsignatura(asignaturaId);
        setItinerarios(datos);

      };

      obtenerDatos();
    }, [asignaturaId]);
  }
  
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

              <div className='contenedor-etiquetas-asignatura'>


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

              <div className='contenedor-horario-asignatura'>
                {(() => {
                  const filterItinerarios = itinerarios.filter((it) => {
                    const idDelItinerario = String(it.asignatura?._id || it.asignatura);
                    const idDeLaAsignatura = String(asignatura._id);
                    
                    return idDelItinerario === idDeLaAsignatura;
                  });

                  if (filterItinerarios.length === 0) {
                    return <p className='texto_itinerario_asignatura'>No se han encontrado horarios</p>;
                  }else{
                    return(
                      <div >
                        <strong>Teoria</strong>
                        {filterItinerarios.filter(it => it.modalidad === 'teoria' ).map((it) => (
                          <div key={it._id} >
                          <div>
                            <p>{it.grupo} - {it.dia} - {it.hora_inicio} - {it.hora_fin} </p>
                          </div>
                        </div>
                          ))}

                        <strong>Practicas</strong>
                        {filterItinerarios.filter(it => it.modalidad === 'practicas' ).map((it) => (
                          <div key={it._id} >
                          <div>
                            <p> {it.dia} - {it.hora_inicio} - {it.hora_fin} </p>
                          </div>
                        </div>
                          ))}
                      </div> 
                    );
                  }
                })()}
              </div>

              <div className='contenedor-dependencias-asignatura'>
                  <div className='texto-etiqueta-asignatura'>
                    {asignatura.prerequisitos.map((preId) => {
                      const asigRequisito = asignaturas.find(asig => String(asig._id) === String(preId));

                      if (!asigRequisito) return null;

                      return(
                        <div key={String(preId)}>
                          <p className='texto_itinerario_asignatura'>
                            {asigRequisito.nombre}
                          </p>
                        </div>
                      );
                    })}
                  </div>
              </div>

              
            </div>
          ))}
      </div>

    </div>
  );
}

export default AsignaturasIndex;
  