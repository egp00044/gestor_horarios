import React, { useContext, useEffect, useState } from 'react';
import { Link,  useNavigate, useParams } from 'react-router-dom';

import { HorarioContext } from '../../context/HorarioContext';
import { AsignaturaContext } from '../../context/AsignaturaContext';
import { horarioListRequest, updateHorarioRequest } from '../../api/horario';  
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';

function EditarHorario() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const [asignaturasSeleccionadas, setAsignaturasSeleccionadas] = useState([]);
  const { horarios, cargarHorarios, borrarHorario, actualizarHorario} = useContext(HorarioContext); //Cargo los horarios
  const [nombreHorario, setNombreHorario] = useState('');
  const { user, isAuthenticated, logout, loading } = useAuth();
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
    e.preventDefault();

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


    const horariosUsuario = horarios;
  

    const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    const horas = ['08:30-09:30', '09:30-10:30', '10:30-11:30', '12:30-13:30', '13:30-14:30', '14:30-15:30',
        '15:30-16:30', '16:30-17:30', '17:30-18:30', '18:30-19:30', '19:30-20:30', '20:30-21:30'];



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
          <h1>Edición del horario</h1>
        </div>


        {isAuthenticated && user && (
          <h2 className="text-xl font-semibold mb-4">
            Hola de nuevo, {user.username}!
          </h2>
        )}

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

          <button type="submit" className='enlace-individual'>Guardar cambios</button>
        </div>


        <label htmlFor="asignatura" className='texto-titulo-creacion-horario'>Selecciona una asignatura:</label>
        <div className='listado-asignaturas-creacion-horario'>
          {asignaturas.map((asignatura) => {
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

export default EditarHorario;
