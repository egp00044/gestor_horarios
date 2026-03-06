import React, { useContext, useEffect, useState } from 'react';
import { Link,  useNavigate } from 'react-router-dom';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { useAuth } from '../../context/AuthContext';
import { horarioListRequest, crearHorarioRequest } from '../../api/horario';  

function CrearHorario() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [asignaturasSeleccionadas, setAsignaturasSeleccionadas] = useState([]);
  const [nombreHorario, setNombreHorario] = useState('');

  const navigate = useNavigate();


  useEffect(() => {
    console.log("user completo:", user);
    console.log("user.token:", user?.token);
  }, [user]);


  useEffect(() => {
    if (loading) return; // Si el AuthContext todavía está verificando el token, no hacemos nada


    if (isAuthenticated) {
      cargarAsignaturas();
    }
  }, [isAuthenticated, user]);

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

    const nuevoHorario = {
      asignaturas: asignaturasSeleccionadas,
    };

    // Solo incluye el nombre si fue completado
    if (nombreHorario.trim() !== '') {
      nuevoHorario.nombre = nombreHorario;
    }

    // Si está cargando la sesión, mostramos un indicador para evitar saltos de interfaz
   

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

export default CrearHorario;
