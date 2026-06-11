import React, { useContext, useEffect, useState } from 'react';
import { Link,  useNavigate } from 'react-router-dom';
import { MultiSelect } from 'primereact/multiselect';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';
import { crearHorarioRequest, crearHorariosPersonalizadosRequest } from '../../api/horario';  

import Navbar from '../../components/Navbar';
import MenuLateral from '../../components/MenuLateral';

function CrearHorario() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const { user, isAuthenticated, logout, loading } = useAuth();
  const {itinerarios, cargarItinerarios } = useContext(ItinerarioContext); 
  const [asignaturasCursadas, setAsignaturasCursadas] = useState([]);
  const [asignaturasExcluidas, setAsignaturasExcluidas] = useState([]); 
  const [asignaturasDeseadas, setAsignaturasDeseadas] = useState([]);
  const [nombreHorario, setNombreHorario] = useState('');
  const [filtros, setFiltros] = useState({
  turno: [],
  curso: [],
  dificultad: [],
  cuatrimestre: [],
  cantidad: 0
});

const [soluciones, setSoluciones] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return; // Si el AuthContext todavía está verificando el token, no hacemos nada
    if (isAuthenticated) {
      cargarAsignaturas();
    }

    cargarItinerarios();

  }, [isAuthenticated, user]);



  const handleSubmit = async (event) => {
    event.preventDefault();

    if (asignaturasCursadas.length === asignaturas.length) {
      alert("Todas las asignaturas han sido cursadas, ¡Enhorabuena!");
      return;
    }

    if (asignaturasExcluidas.length === asignaturas.length) {
      alert("No podemos crear un horario sin asignaturas");
      return;
    }

    const parametros = {
      asignaturasCursadas,
      asignaturasExcluidas, 
      asignaturasDeseadas,
      asignaturas
    }

    const preferencias = {
      curso: filtros.curso,
      turno: filtros.turno,
      dificultad: filtros.dificultad,
      cuatrimestre: filtros.cuatrimestre
    }

    try {
      const token = user?.token || null;
      console.log("Enviando:", { ...parametros, preferencias });

      const respuesta = await crearHorariosPersonalizadosRequest({ ...parametros, preferencias });
      alert("Horarios creados correctamente.");
      setSoluciones(respuesta.data);
      setPasoActual(5); 

    } catch (error) {
      console.error(error);
      alert("Hubo un error al crear el horario_.");
    }
  };

  const toggleFiltro = (campo, valor) => {
    setFiltros(prev => ({
      ...prev,
      [campo]: prev[campo].includes(valor)
        ? prev[campo].filter(v => v !== valor)  // quita si ya está
        : [...prev[campo], valor]               // añade si no está
    }));
  };

  const [pasoActual, setPasoActual] = useState(1);

  
  const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const horas = ['08:30-09:30', '09:30-10:30', '10:30-11:30', '12:30-13:30', '13:30-14:30', '14:30-15:30',
      '15:30-16:30', '16:30-17:30', '17:30-18:30', '18:30-19:30', '19:30-20:30', '20:30-21:30'];

        useEffect(() => {
  if (pasoActual === 5) {
    console.log("SOLUCIONES:", JSON.stringify(soluciones[0], null, 2));
    console.log("ITINERARIOS:", JSON.stringify(itinerarios[0], null, 2));
  }
}, [pasoActual]);

  return (
    <div className="contenedor-principal-crear-horario">

      <div className='organizar-nabvar-menu'>
        <MenuLateral />    
        <Navbar />   
      </div>

      <div className='cabecera-horario'>
        <div className='titulo-vista-horarios'>
          <h1>Crear horario personalizado</h1>
        </div>
      </div>


      <div className="contenedor-wizard">
        {pasoActual === 1 && (
          <div className="paso">

            <div className='titulo-contenedor-creacion-horario'> 
              <h1> Selecciona las asignaturas ya cursadas</h1>
            </div>

            <div className='cuerpo-contenedor-creacion-horario'> 
              <div className='creacion-horario-listado-asignaturas'>
                {asignaturas.map((asignatura) => {
                  const isChecked = asignaturasCursadas.includes(asignatura._id);
                  return (
                    <label 
                      key={asignatura._id} 
                      className={`creacion-horario-caja-asignatura ${isChecked ? 'seleccionada' : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                    <input
                      type="checkbox"
                      value={asignatura._id}
                      checked={isChecked}
                      onChange={(e) => {
                        const id = e.target.value;
                        setAsignaturasCursadas(prev => 
                          prev.includes(id)
                            ? prev.filter(item => item !== id)
                            : [...prev, id]
                        );
                      }}
                      style={{ display: 'none' }} // Ocultamos el checkbox
                    />
                      {asignatura.nombre}
                    </label>
                  );
                })}
              </div>

            <div className='contenedor-botones-creacion-horario'> 
              <button className='boton-individual-general' onClick={() => setPasoActual(2)}>Siguiente</button>
            </div>
            </div>
          </div>
        )}


        {pasoActual === 2 && (
          <div className="paso">

            <div className='titulo-contenedor-creacion-horario'> 
              <h1> Selecciona las asignaturas que no te interese cursar este curso</h1>
            </div>

            <div className='cuerpo-contenedor-creacion-horario'> 
                
              <div className='creacion-horario-listado-asignaturas'>
                {asignaturas
                .filter(asig => !asignaturasCursadas.includes(asig._id))
                .map((asignatura) => {
                  const isChecked = asignaturasExcluidas.includes(asignatura._id);
                  return (
                    <label 
                      key={asignatura._id} 
                      className={`creacion-horario-caja-asignatura ${isChecked ? 'seleccionada' : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                    <input
                      type="checkbox"
                      value={asignatura._id}
                      checked={isChecked}
                      onChange={(e) => {
                        const id = e.target.value;
                        setAsignaturasExcluidas(prev => 
                          prev.includes(id)
                            ? prev.filter(item => item !== id)
                            : [...prev, id]
                        );
                      }}
                      style={{ display: 'none' }} // Ocultamos el checkbox
                    />
                      {asignatura.nombre}
                    </label>
                  );
                })}
              </div>
              <div className='contenedor-botones-creacion-horario'> 
                <button className='boton-individual-general' onClick={() => setPasoActual(3)}>Siguiente</button>
                <button className='boton-individual-general' onClick={() => setPasoActual(1)}>Anterior</button>         
              </div>
            </div>
          </div>
        )}


        {pasoActual === 3 && (
          <div className="paso">
        
            <div className='titulo-contenedor-creacion-horario'> 
              <h1> Selecciona las asignaturas que si te interese cursar este curso</h1>
            </div>

            <div className='cuerpo-contenedor-creacion-horario'> 

              <div className='creacion-horario-listado-asignaturas'>
                {asignaturas
                .filter(asig => !asignaturasCursadas.includes(asig._id) && !asignaturasExcluidas.includes(asig._id))
                .map((asignatura) => {
                  const isChecked = asignaturasDeseadas.includes(asignatura._id);
                  return (
                    <label 
                      key={asignatura._id} 
                      className={`creacion-horario-caja-asignatura ${isChecked ? 'seleccionada' : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                    <input
                      type="checkbox"
                      value={asignatura._id}
                      checked={isChecked}
                      onChange={(e) => {
                        const id = e.target.value;
                        setAsignaturasDeseadas(prev => 
                          prev.includes(id)
                            ? prev.filter(item => item !== id)
                            : [...prev, id]
                        );
                      }}
                      style={{ display: 'none' }} // Ocultamos el checkbox
                    />
                      {asignatura.nombre}
                    </label>
                  );
                })}
              </div>

              <div className='contenedor-botones-creacion-horario'> 
                <button className='boton-individual-general' onClick={() => setPasoActual(4)}>Siguiente</button>
                <button className='boton-individual-general' onClick={() => setPasoActual(2)}>Anterior</button>         
              </div>
            </div>
          </div>
        )}



        {pasoActual === 4 && (
          <div className="paso">
        
            <div className='titulo-contenedor-creacion-horario'> 
              <h1> Selecciona el curso preferente</h1>
            </div>

            <div className='cuerpo-contenedor-creacion-horario'> 
              <div className='filtros-creacion-horario'> 
                <div className="grupo-filtro">
                  <p>Curso</p>
                  <div className="lista-botones-filtro">
                    {[{valor: 'todos', label: 'Todos'}, {valor: '1', label: '1º'}, {valor: '2', label: '2º'}, {valor: '3', label: '3º'}, {valor: '4', label: '4º'}].map(({valor, label}) => (
                      <button
                        key={valor}
                        className={`boton-filtro ${filtros.curso.includes(valor) ? 'activo' : ''}`}
                        onClick={() => toggleFiltro('curso', valor)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filtro dificultad */}
                <div className="grupo-filtro">
                  <p>Dificultad</p>
                  <div className="lista-botones-filtro">
                    {['todos', 'baja', 'media', 'moderada', 'alta', 'critica'].map(valor => (
                      <button
                        key={valor}
                        className={`boton-filtro ${filtros.dificultad.includes(valor) ? 'activo' : ''}`}
                        onClick={() => toggleFiltro('dificultad', valor)}
                      >
                        {valor === 'todos' ? 'Cualquiera' : valor}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filtro cuatrimestre */}
                <div className="grupo-filtro">
                  <p>Cuatrimestre</p>
                  <div className="lista-botones-filtro">
                    {[{valor: 'todos', label: 'Cualquiera'}, {valor: '1', label: '1º'}, {valor: '2', label: '2º'}].map(({valor, label}) => (
                      <button
                        key={valor}
                        className={`boton-filtro ${filtros.cuatrimestre.includes(valor) ? 'activo' : ''}`}
                        onClick={() => toggleFiltro('cuatrimestre', valor)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              <div className='contenedor-botones-creacion-horario'> 
                <button type="button" onClick={handleSubmit} className='boton-individual-general'>Crear horario</button>
                <button className='boton-individual-general' onClick={() => setPasoActual(3)}>Anterior</button>         
              </div>

            </div>


          </div>
        )}

        {pasoActual === 5 && (
          <div className="paso">

            <div className='titulo-contenedor-creacion-horario'> 
              <h1>Horarios generados</h1>
            </div>

            <div className='cuerpo-contenedor-creacion-horario-generado'> 

              <div className="listado-horarios-generados">
                {soluciones.map((solucion, index) => (
                  <div key={index} className="opcion-horario-generado">

                    <h2>Opción {index + 1}</h2>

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

                                const idsAsignaturas = solucion.map(asig => String(asig._id).trim());
                                const itinerariosEnCelda = itinerarios.filter(itin => {
                                  const idAsignatura = String(itin.asignatura?._id || itin.asignatura).trim();
                                  const diaCoincide = itin.dia?.trim() === diaActual.trim();
                                  const horaCoincide = itin.hora_inicio?.trim() === horaInicioActual.trim(); // 👈 hora_inicio
                                  return idsAsignaturas.includes(idAsignatura) && diaCoincide && horaCoincide;
                                });

                                return (
                                  <div key={colIndex} className="celda-horario">
                                    {itinerariosEnCelda.map((itin, idx) => (
                                      <div key={idx} className="celda-horario-titulo-asignatura">
                                        {solucion.find(a => String(a._id).trim() === String(itin.asignatura?._id || itin.asignatura).trim())?.nombre}

                                        <div className='celda-horario-caracteristicas-asignatura'>
                                          <div className='celda-horario-asignatura-informacion'>{solucion.find(a => String(a._id).trim() === String(itin.asignatura?._id || itin.asignatura).trim())?.modalidad}</div>
                                          <div className='celda-horario-asignatura-informacion'>{solucion.find(a => String(a._id).trim() === String(itin.asignatura?._id || itin.asignatura).trim())?.modalidad}</div>
                                          <div className='celda-horario-asignatura-informacion'>{solucion.find(a => String(a._id).trim() === String(itin.asignatura?._id || itin.asignatura).trim())?.modalidad}</div>
                                        </div>

                                      </div>
                                      
                                    ))}
                                  </div>
                                );

                              })}
                          </div>
                        ))}
                      </div>
                  

                  </div>
                ))}
                
              </div>


              <div className='contenedor-botones-creacion-horario'> 
                  <button className='boton-individual-general' onClick={() => setPasoActual(4)}>Anterior</button>      
                  <button className='boton-individual-general' onClick={() => guardarHorario(solucion)}>
                    Guardar este horario
                  </button>   
              </div>

            </div>

          </div>
        )}

      </div>
    </div>

  );
}

export default CrearHorario;
