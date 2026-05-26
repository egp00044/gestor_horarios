import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { HorarioContext } from '../../context/HorarioContext';
import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';


function HorariosIndex() {
  const { horarios, cargarHorarios, borrarHorario, actualizarHorario } = useContext(HorarioContext); //Cargo los horarios
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext); //Cargo las asignaturas
  const { itinerarios, cargarItinerarios } = useContext(ItinerarioContext); //Cargo los itinerarios
  const { user, isAuthenticated, logout, loading} = useAuth();


  //const [horarioInvitado, setHorarioInvitado] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return; // Si el AuthContext todavía está verificando el token, no hacemos nada

    // Si por algún error llegamos aquí sin estar logueados (aunque el ProtectedRoute debería evitarlo)
    if (!isAuthenticated) {
        navigate("/login");
        return;
    }

    // Cargamos los datos del servidor
    cargarHorarios();
    cargarAsignaturas();
    cargarItinerarios();
    //setHorarioInvitado(null); // limpia el invitado si ya está autenticado


    //if (!isAuthenticated) {
    //  const local = localStorage.getItem("horarioInvitado");
    //  if (local) {
    //    setHorarioInvitado(JSON.parse(local));
    //  }
    //}
  }, [isAuthenticated, loading]); // Dependemos de loading para saber cuándo actuar

  // Si está cargando la sesión, mostramos un indicador para evitar saltos de interfaz
  if (loading) {
    return <div className="cargando">Verificando sesión...</div>;
  }

  const horariosUsuario = horarios;
  

  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const horas = ['08:30-09:30', '09:30-10:30', '10:30-11:30', '12:30-13:30', '13:30-14:30', '14:30-15:30',
     '15:30-16:30', '16:30-17:30', '17:30-18:30', '18:30-19:30', '19:30-20:30', '20:30-21:30'];

  return (
    <div className="contenedor-principal-horario">
  
      <div className='cabecera-horario'>
        <div className='enlaces-horario'>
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

 

          <Link to="/crearHorarios" className="enlace-individual">
            Crear un nuevo horario
          </Link>  


          <Link to="/asignaturas" className="enlace-individual">
            Ver listado a signaturas 
          </Link> 



        </div>

        <div className='titulo-vista-horarios'>
          <h1>Listado de horarios</h1>
        </div>
      </div>

      <div className="listado-horarios">
        {horariosUsuario.length > 0 ? (
          horariosUsuario.map((horario) => {
            // Obtener IDs de asignaturas del horario
            const asignaturasIds = horario.asignaturas.map(a => a._id || a); // si vienen como objetos o solo ids
            
            // Filtrar itinerarios que tengan asignatura en las asignaturas del horario
            const itinerariosDelHorario = itinerarios.filter(itin =>
              asignaturasIds.includes(itin.asignatura._id || itin.asignatura)
            );



            return (
              <div key={horario._id}>

                <div className="caja-horario">
                  <div className="titulo-horario-individual">
                    <strong>{horario.nombre}</strong>

                        <button 
                          onClick={() => borrarHorario(horario)} 
                          className="enlace-individual"
                        >
                          Eliminar horario 
                        </button>
                
                        <button 
                          onClick={() => navigate(`/editarHorarios/${horario._id}`)} 
                          className="enlace-individual"
                        >
                          Editar horario 
                        </button>

                  </div>

                  <div className="matriz-horario">
                    {[...Array(horas.length + 1)].map((_, rowIndex) => (
                      <div key={rowIndex} className="fila-horario">

                        {[...Array(diasSemana.length + 1)].map((_, colIndex) => {
                          if (rowIndex === 0) {
                            // Primera fila: mostrar días (menos columna 0)
                            return (
                              <div key={colIndex} className="celda-horario">
                                {colIndex === 0 ? '' : diasSemana[colIndex - 1]}
                              </div>
                            );
                          }

                          if (colIndex === 0) {
                            // Primera columna: mostrar horas (menos fila 0)
                            return (
                              <div key={colIndex} className="celda-horario">
                                {horas[rowIndex - 1]}
                              </div>
                            );
                          }

                          // Celdas con itinerarios: busco el itinerario que coincida con el día y hora
                          const diaActual = diasSemana[colIndex - 1];
                          const horaInicioActual = horas[rowIndex - 1].split('-')[0]; 

                            
                          const itinerarioEncontrado = itinerariosDelHorario.find(itin => {
                            return itin.dia === diaActual && itin.hora_inicio === horaInicioActual;
                          });

                          return (
                            <div key={colIndex} className="celda-horario">
                              "{itinerarioEncontrado ? (
                                <>
                                  <strong>{itinerarioEncontrado.nombre_asignatura || 'Asignatura'}</strong><br />
                                  {itinerarioEncontrado.hora_inicio} - {itinerarioEncontrado.hora_fin}
                                  {itinerarioEncontrado.modalidad}
                                </>
                              ) : (
                                <>&nbsp;</>  // celda vacía
                              )}"
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>




                </div>
              </div>
            );
          })
        ) : (
          <p>No hay horarios para mostrar.</p>
        )}
      </div>

    </div>
  );
}

export default HorariosIndex;
