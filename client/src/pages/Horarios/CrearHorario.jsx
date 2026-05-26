import React, { useContext, useEffect, useState } from 'react';
import { Link,  useNavigate } from 'react-router-dom';
import { MultiSelect } from 'primereact/multiselect';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { useAuth } from '../../context/AuthContext';
import { crearHorarioRequest } from '../../api/horario';  

function CrearHorario() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [asignaturasSeleccionadas, setAsignaturasSeleccionadas] = useState([]);
  const [nombreHorario, setNombreHorario] = useState('');
  const [filtros, setFiltros] = useState({
  turno: 'todos',
  curso: 'todos',
  dificultad: 'todos',
  cuatrimestre: 'todos'
});

  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return; // Si el AuthContext todavía está verificando el token, no hacemos nada
    if (isAuthenticated) {
      cargarAsignaturas();
    }
  }, [isAuthenticated, user]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (asignaturasSeleccionadas.length === 0) {
      alert("Selecciona al menos una asignatura.");
      return;
    }

    const nuevoHorario = { asignaturas: asignaturasSeleccionadas , };
    if (nombreHorario.trim() !== '') nuevoHorario.nombre = nombreHorario; // Solo incluye el nombre si fue completado   

    try {
      const token = user?.token || null;  //si el usuario no esta definido (invitado) el modelo por defecto lo "soluciona"
      await crearHorarioRequest(nuevoHorario, token);
      alert("Horario creado correctamente.");
      navigate('/horarios');
    } catch (error) {
      console.error(error);
      alert("Hubo un error al crear el horario_.");
    }
  };

  const handleFiltro = (campo, valor) => {
  setFiltros(prev => ({ ...prev, [campo]: valor }));
};

  const asignaturasFiltradas = asignaturas.filter(asig => {
    if (filtros.curso !== 'todos' && String(asig.curso) !==filtros.curso) return false;
    if (filtros.dificultad !== 'todos' && String(asig.dificultad) !==filtros.dificultad) return false;
    if (filtros.cuatrimestre !== 'todos' && asig.cuatrimestre !== filtros.cuatrimestre) return false;

    return true;
  });


  return (

    <div className="contenedor-principal-asignaturas">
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

          <Link to="/horarios" className="enlace-individual">
            Ver horarios
          </Link>  

          <Link to="/asignaturas" className="enlace-individual">
            Ver listado a signaturas 
          </Link> 

        </div>

        <div className='titulo-vista-horarios'>
          <h1>Creación de un horario</h1>
        </div>


        {isAuthenticated && user && (
          <h2 className="text-xl font-semibold mb-4">
            Hola de nuevo, {user.username}!
          </h2>
        )}

      </div>

    

      <label htmlFor="nombre" className='texto-titulo-creacion-horario'>Seleccione los requisitos:</label>

        <div className='filtros-asignaturas-creacion-horario'>
        
            <select value={filtros.curso}
                    onChange={(e) =>handleFiltro('curso', e.target.value)}
                    className= "caja-filtros-asignaturas-creacion-horario"
            >
              <option value="todos">Todos los cursos</option>
              <option value="1">Primero</option>
              <option value="2">Segundo</option>        
              <option value="3">Tercero</option>        
              <option value="4">Cuatro</option>        
            </select>

            <select value={filtros.dificultad}
                    onChange={(e) =>handleFiltro('dificultad', e.target.value)}
                    className= "caja-filtros-asignaturas-creacion-horario"
            >
              <option value="todos">Todas las dificultades</option>
              <option value="baja">Baja</option>
              <option value="media">Media</option>        
              <option value="moderada">Moderada</option>        
              <option value="alta">Alta</option>        
              <option value="critica">Crítica</option>        
            </select>

            <select value={filtros.cuatrimestre}
                    onChange={(e) =>handleFiltro('cuatrimestre', e.target.value)}
                    className= "caja-filtros-asignaturas-creacion-horario"
            >
              <option value="todos">Todos los cuatrimestres</option>
              <option value="1">Primero</option>
              <option value="2">Segundo</option>        
            </select>

            <button onClick={() => setFiltros({ turno: 'todos', curso: 'todos' })}>
              Limpiar filtros
            </button>
      </div>


      <form onSubmit={handleSubmit} className='formulario-creacion-horario'>


        <label htmlFor="nombre" className='texto-titulo-creacion-horario'>Nombre del horario:</label>
        
        <div className='cabecera-titulo-horario'>
          <input
            type="text"
            id="nombre"
            className="intup-nombre-horario"
            value={nombreHorario}
            onChange={(e) => setNombreHorario(e.target.value)}
            placeholder="Ej: Horario de Matemáticas"
          />

          <button type="submit" className='enlace-individual'>Crear horario</button>
        </div>


        <label htmlFor="asignatura" className='texto-titulo-creacion-horario'>Selecciona una asignatura:</label>
        <div className='listado-asignaturas-creacion-horario'>
          {asignaturasFiltradas.map((asignatura) => {
            const isChecked = asignaturasSeleccionadas.includes(asignatura._id);
            return (
              <label 
                key={asignatura._id} 
                className={`caja-asignatura-creacion-horario ${isChecked ? 'seleccionada' : ''}`}
                style={{ cursor: 'pointer' }}
              >
              <input
                type="checkbox"
                value={asignatura._id}
                checked={isChecked}
                onChange={(e) => {
                  const id = e.target.value;
                  setAsignaturasSeleccionadas(prev => 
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

        
      </form>
    </div>
  );
}

export default CrearHorario;
