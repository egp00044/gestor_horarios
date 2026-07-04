import React, { useContext, useEffect, useState } from 'react';
import { Link,  useNavigate, useParams } from 'react-router-dom';

import { HorarioContext } from '../../context/HorarioContext';
import { horarioListRequest, updateHorarioRequest } from '../../api/horario';  
import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';

import Navbar from '../../components/Navbar';
import MenuLateral from '../../components/MenuLateral';

function EditarHorario() {
  const {horarios, cargarHorarios, borrarHorario, actualizarHorario} = useContext(HorarioContext); //Cargo los horarios
  const {asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const {itinerarios, cargarItinerarios } = useContext(ItinerarioContext); //Cargo los itinerarios
  const {user, isAuthenticated, logout, loading } = useAuth();

  const [asignaturasSeleccionadas, setAsignaturasSeleccionadas] = useState([]);
  const [nombreHorario, setNombreHorario] = useState('');
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [seleccionTemporal, setSeleccionTemporal] = useState([]);
  const { id } = useParams(); // Si hay ID, estamos editando

  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return; // Si el AuthContext todavía está verificando el token, no hacemos nada

    if (isAuthenticated) {
      cargarAsignaturas();
    }else{
        navigate("/login");
        return;
    }

    cargarHorarios();
    cargarAsignaturas();
    cargarItinerarios();

  }, [isAuthenticated, user]);

  


  useEffect(() => {
      // Si hay un ID en la URL, buscamos el horario en nuestra lista
      if (id && horarios) {
          const horarioEncontrado = horarios.find(h => h._id === id);
      if (horarioEncontrado) {
          // RELLENAMOS LOS CAMPOS CON LOS DATOS PREVIOS
          setNombreHorario(horarioEncontrado.nombre || "");
          
          // Mapeamos para quedarnos solo con los IDs si vienen como objetos
          const idsPrevios = horarioEncontrado.asignaturas.map(asig => asig._id || asig);
          setAsignaturasSeleccionadas(idsPrevios);
      }
      }
  }, [id, horarios]);

  const handleChangeAsignatura = (e) => {
    const opciones = Array.from(e.target.selectedOptions);
    const valores = opciones.map(opcion => opcion.value);
    setAsignaturasSeleccionadas(valores);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (asignaturasSeleccionadas.length === 0) {
        alert("Selecciona al menos una asignatura.");
        return;
    }

    // Preparamos el objeto con los datos actuales del formulario
    const datosHorario = {
        asignaturas: asignaturasSeleccionadas,
        nombre: nombreHorario.trim() !== '' ? nombreHorario : "Sin nombre"
    };

    try {
        if (id) {
        // MODO EDICIÓN
          await actualizarHorario(id, datosHorario); 
          alert("Horario actualizado correctamente.");
        } else {
          // MODO CREACIÓN
          await crearHorarioRequest(datosHorario);
          alert("Horario creado correctamente.");
        }
        navigate('/horarios');
    } catch (error) {
        console.error(error);
        alert(id ? "Error al actualizar." : "Error al crear.");
    }
  };

  if (loading) {
      return <div className="cargando">Verificando sesión...</div>;
  }

  if (!horarios || !itinerarios) {
    return <div className="cargando">Cargando datos...</div>;
  }
  const horarioActual = horarios.find(h => h._id === id);

  
  if (!horarioActual) {
    return <div className="cargando">Cargando horario...</div>;
  }
  const asignaturasIds = horarioActual.asignaturas.map(a => a._id || a); // Obtener IDs de asignaturas del horario

  
  // Filtrar itinerarios que tengan asignatura en las asignaturas del horario
  const itinerariosDelHorario = itinerarios.filter(itin =>
    asignaturasIds.includes(itin.asignatura._id || itin.asignatura)
  );



  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const horas = ['08:30-09:30', '09:30-10:30', '10:30-11:30', '11:30-12:30', '12:30-13:30', '13:30-14:30', '14:30-15:30',
      '15:30-16:30', '16:30-17:30', '17:30-18:30', '18:30-19:30', '19:30-20:30', '20:30-21:30'];


  const abrirModal = () => {
    setSeleccionTemporal([...asignaturasSeleccionadas]);
    setMenuAbierto(true);
  }
  const handleAceptar = async() => {
    setAsignaturasSeleccionadas(seleccionTemporal);

    const datosHorario = {
      asignaturas: seleccionTemporal,
      nombre: nombreHorario.trim() !== '' ? nombreHorario : "Sin nombre"
    };
    await actualizarHorario(id, datosHorario);
    setMenuAbierto(false);
  }
  const handleCancelar = () => {
    setSeleccionTemporal([]);
    setMenuAbierto(false);
  };


  return (
    <div className="contenedor-principal-editar-horario">
       
      <div className='organizar-nabvar-menu'>
        <MenuLateral />    
        <Navbar />   
      </div>

      <div className='cabecera-horario'>
        <div className='titulo-vista-horarios'>
          <h1>Edición del horario</h1>
        </div>
      </div>


      <div className='contenedor-editar-horario'>

        <div className="contenedor-editar-horario-matriz">
          
          <div className="edicion-nombre-horario">
            <input
              type="text"
              id="nombre"
              className="intup-nombre-horario"
              value={nombreHorario}
              onChange={(e) => setNombreHorario(e.target.value)}
              placeholder="Ej: Horario de Matemáticas"
            />

          </div>


          <div className="matriz-horario">
            {[...Array(horas.length + 1)].map((_, rowIndex) => (
              <div key={rowIndex} className="fila-horario">

                {[...Array(diasSemana.length + 1)].map((_, colIndex) => {
                  if (rowIndex === 0) {
                    // Primera fila: mostrar días (menos columna 0)
                    return (
                      <div key={colIndex} className="celda-horario-dias">
                        {colIndex === 0 ? '' : diasSemana[colIndex - 1]}
                      </div>
                    );
                  }

                  if (colIndex === 0) {
                    // Primera columna: mostrar horas (menos fila 0)
                    return (
                      <div key={colIndex} className="celda-horario-horas">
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

        
                  const asignaturaEncontrada = itinerarioEncontrado ? asignaturas.find(asig =>
                    String(asig._id) === String(itinerarioEncontrado.asignatura._id || itinerarioEncontrado.asignatura)
                  ):null;
                            

                  return (
                    <div key={colIndex} className="celda-horario">
                      {itinerarioEncontrado ? (
                        <>
                          <div className='celda-horario-titulo-asignatura'>{itinerarioEncontrado.nombre_asignatura || 'Asignatura'}</div>
                          <div className='celda-horario-caracteristicas-asignatura'>
                            <div className='celda-horario-asignatura-informacion'>{itinerarioEncontrado.modalidad}</div>
                            <div className='celda-horario-asignatura-informacion'>cuatri {asignaturaEncontrada.cuatrimestre}</div>
                            <div className='celda-horario-asignatura-informacion'>curso {asignaturaEncontrada.curso}</div>
                          </div>
                        </>
                      ) : (
                        <>&nbsp;</>  // celda vacía
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>


        <div className='contenedor-botones-horario'>
          <button type="button" className='boton-horario' onClick={handleSubmit} >Guardar cambios</button>

          <div className="contenedor-menu-desplegable">
            
            <button className='boton-horario' onClick={abrirModal}>
              Editar Asignaturas
            </button>

            {menuAbierto && (
              <div className="modal-desplegable" onClick={handleCancelar}>
                <div className="modal-ventana" onClick={(e) => e.stopPropagation()}>


                  <form className='formulario-edicion-horario'>
                    <div className='contenedor-titulo-botones'>
                      <label htmlFor="asignatura" className='texto-titulo-creacion-horario'>
                        Selecciona una asignatura:
                      </label>

                      <div className="modal-botones">
                        <button className='boton-horario' onClick={handleCancelar}>Cancelar</button>
                        <button className='boton-horario' onClick={handleAceptar}>Aceptar</button>
                      </div>

                    </div>
                  
                      <div className='edicion-horario-listado-asignaturas'>
                        {asignaturas.map((asignatura) => {
                          const isChecked = seleccionTemporal.includes(asignatura._id);
                          return (
                            <label 
                              key={asignatura._id} 
                              className={`edicion-horario-caja-asignatura ${isChecked ? 'seleccionada' : ''}`}
                              style={{ cursor: 'pointer' }}
                            >
                            <input
                              type="checkbox"
                              value={asignatura._id}
                              checked={isChecked}
                              
                              onChange={(e) => {
                                const asigId = e.target.value;
                                setSeleccionTemporal(prev => 
                                  prev.includes(asigId)
                                    ? prev.filter(item => item !== asigId)
                                    : [...prev, asigId]
                                );
                              }}
                              style={{ display: 'none' }} // Ocultamos el checkbox
                            />
                              {asignatura.nombre}
                            </label>
                          );
                        })}
                      </div>
          
                  </form>

                </div>
              </div>

            )}

          </div>        
        </div>
      </div>
    </div>
  );
}

export default EditarHorario;
