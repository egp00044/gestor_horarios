import React, { useContext, useEffect, useState } from 'react';
import { Link,  useNavigate } from 'react-router-dom';
import { MultiSelect } from 'primereact/multiselect';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { useAuth } from '../../context/AuthContext';
import { crearHorarioRequest, crearHorariosPersonalizadosRequest } from '../../api/horario';  

import Navbar from '../../components/Navbar';
import MenuLateral from '../../components/MenuLateral';

function CrearHorario() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [asignaturasCursadas, setAsignaturasCursadas] = useState([]);
  const [asignaturasExcluidas, setAsignaturasExcluidas] = useState([]); 
  const [asignaturasDeseadas, setAsignaturasDeseadas] = useState([]);
  const [nombreHorario, setNombreHorario] = useState('');
  const [filtros, setFiltros] = useState({
  turno: 'todos',
  curso: 'todos',
  dificultad: 'todos',
  cuatrimestre: 'todos'
});

const [soluciones, setSoluciones] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return; // Si el AuthContext todavía está verificando el token, no hacemos nada
    if (isAuthenticated) {
      cargarAsignaturas();
    }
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

  const [pasoActual, setPasoActual] = useState(1);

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
            <h1> Selecciona las asignaturas ya cursadas</h1>
            <button className='enlace-individual' onClick={() => setPasoActual(2)}>Siguiente</button>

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

          </div>
        )}


        {pasoActual === 2 && (
          <div className="paso">
            <h1> Selecciona las asignaturas que no te interese cursar este curso</h1>

            <button className='enlace-individual' onClick={() => setPasoActual(1)}>Anterior</button>         
            <button className='enlace-individual' onClick={() => setPasoActual(3)}>Siguiente</button>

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


          </div>
        )}


        {pasoActual === 3 && (
          <div className="paso">
            <h1> Selecciona las asignaturas que si te interese cursar este curso</h1>
        
            <button className='enlace-individual' onClick={() => setPasoActual(2)}>Anterior</button>         
            <button className='enlace-individual' onClick={() => setPasoActual(4)}>Siguiente</button>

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
          </div>
        )}



        {pasoActual === 4 && (
          <div className="paso">
            <h1> Selecciona el curso preferente</h1>

            <button className='enlace-individual' onClick={() => setPasoActual(3)}>Anterior</button>         
            <button type="button" onClick={handleSubmit} className='enlace-individual'>Crear horario</button>


            <div className='creacion-horario-listado-asignaturas'>

              <select value={filtros.curso}
                onChange={(e) => setFiltros(prev => ({ ...prev, curso: e.target.value }))}
              >
                <option value="todos">Todos los cursos</option>
                <option value="1">Primero</option>
                <option value="2">Segundo</option>        
                <option value="3">Tercero</option>        
                <option value="4">Cuatro</option>        
              </select>

              <select value={filtros.turno}
                onChange={(e) => setFiltros(prev => ({ ...prev, turno: e.target.value }))}
              >
                <option value="todos">Todos los turnos</option>
                <option value="mañana">Mañanas</option>
                <option value="tarde">Tardes</option>        
              </select>


              <select value={filtros.dificultad}
                onChange={(e) => setFiltros(prev => ({ ...prev, dificultad: e.target.value }))}
              >
                <option value="todos">Cualquiera</option>
                <option value="baja">Baja</option>
                <option value="media">Media</option>       
                <option value="moderada">Moderada</option>     
                <option value="alta">Alta</option>       
                <option value="critica">Critica</option>       
              </select>

              <select value={filtros.cuatrimestre}
                onChange={(e) => setFiltros(prev => ({ ...prev, cuatrimestre: e.target.value }))}
              >
                <option value="1&2">Cualquiera</option>
                <option value="1">Primero</option>
                <option value="2">Sergundo</option>         
              </select>

            </div>
          </div>
        )}

        {pasoActual === 5 && (
          <div className="paso">
            <h1>Horarios generados</h1>

            <div className="lista-soluciones">
              {soluciones.map((solucion, index) => (
                <div key={index} className="solucion">
                  <h2>Opción {index + 1}</h2>
                  <div className="lista-asignaturas-solucion">
                    {solucion.map((nombre, i) => (
                      <div key={i} className="asignatura-solucion">
                        {nombre}
                      </div>
                    ))}
                  </div>
                  <button onClick={() => guardarHorario(solucion)}>
                    Guardar este horario
                  </button>
                </div>
              ))}
            </div>

            <button onClick={() => setPasoActual(4)}>Atrás</button>
          </div>
        )}

        {/*
        {pasoActual === 5 && (
          <div className="paso">
            <h1> Selecciona el turno preferente</h1>

            <button className='enlace-individual' onClick={() => setPasoActual(4)}>Anterior</button>         
            <button className='enlace-individual' onClick={() => setPasoActual(6)}>Siguiente</button>


            <div className='creacion-horario-listado-asignaturas'>

              <select value={filtros.turno}
                onChange={(e) => setFiltros(prev => ({ ...prev, turno: e.target.value }))}
              >
                <option value="todos">Todos los turnos</option>
                <option value="mañana">Mañanas</option>
                <option value="tarde">Tardes</option>        
              </select>
            </div>
          </div>
        )}

        {pasoActual === 6 && (
          <div className="paso">
            <h1> Selecciona la dificultad media deseada</h1>

            <button className='enlace-individual' onClick={() => setPasoActual(5)}>Anterior</button>         
            <button className='enlace-individual' onClick={() => setPasoActual(7)}>Siguiente</button>


            <div className='creacion-horario-listado-asignaturas'>

              <select value={filtros.dificultad}
                onChange={(e) => setFiltros(prev => ({ ...prev, dificultad: e.target.value }))}
              >
                <option value="todos">Cualquiera</option>
                <option value="baja">Baja</option>
                <option value="media">Media</option>       
                <option value="moderada">Moderada</option>     
                <option value="alta">Alta</option>       
                <option value="critica">Critica</option>       
              </select>
            </div>
          </div>
        )}

        {pasoActual === 7 && (
          <div className="paso">
            <h1> Selecciona el cuatrimestre a cursar</h1>

            <button className='enlace-individual' onClick={() => setPasoActual(6)}>Anterior</button>  
            <button type="button" onClick={handleSubmit} className='enlace-individual'>Crear horario</button>


            <div className='creacion-horario-listado-asignaturas'>

              <select value={filtros.cuatrimestre}
                onChange={(e) => setFiltros(prev => ({ ...prev, cuatrimestre: e.target.value }))}
              >
                <option value="1&2">Cualquiera</option>
                <option value="1">Primero</option>
                <option value="2">Sergundo</option>         
              </select>
            </div>
          </div>
        )}
*/}

      </div>
    </div>

  );
}

export default CrearHorario;
