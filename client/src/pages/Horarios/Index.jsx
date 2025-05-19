import React, { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { HorarioContext } from '../../context/HorarioContext';
import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';

function HorariosIndex() {
  const { horarios, cargarHorarios } = useContext(HorarioContext);
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const { itinerarios, cargarItinerarios } = useContext(ItinerarioContext);
  const { user, isAuthenticated } = useAuth();

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      cargarHorarios();
      cargarAsignaturas();
      cargarItinerarios();
    }
  }, [isAuthenticated]);

  // Filtrar los horarios del usuario actual
  const horariosUsuario = horarios?.filter((horario) => horario.user._id === user?.id) || [];

  return (
    <div className="contenedor-principal-horario">

      <div className="listado-horarios">
        {horariosUsuario.length === 0 ? (
          <div className="sin-horarios">
            <p>No tienes horarios guardados.</p>

            <button onClick={() => navigate('/asignaturas')} className="btn-crear-horario">
              Ver asignaturas
            </button>

            <button onClick={() => navigate('/crearHorarios')} className="btn-crear-horario">
              Crear nuevo horario
            </button>

             <button onClick={() => navigate('/register')} className="btn-crear-horario">
              Registrarte
            </button>

            <button onClick={() => navigate('/login')} className="btn-crear-horario">
              Inicia sesión
            </button>

          </div>
        ) : (
              horariosUsuario.map((horario) => {
              return (
                  <div key={horario._id}>
                    <div className="horario-enlaces">
                      <Link to="/asignaturas" className="enlace-individual">
                        Asignaturas
                      </Link>

                      <Link to="/crearHorarios" className="enlace-individual">
                        Crear nuevo horario
                      </Link>

                      <Link to="/asignaturas" className="enlace-individual">
                        Cerrar sesión
                      </Link>
                    </div>

                    <div className="caja-horario">
                      <div className="cabecera-horario">
                        <strong>{horario.nombre}</strong>
                      </div>

                      <div className="matriz-horario">
                        {[...Array(10)].map((_, rowIndex) => (
                          <div key={rowIndex} className="fila-horario">
                            {[...Array(5)].map((_, colIndex) => (
                              <div key={colIndex} className="celda-horario">
                                {`Fila ${rowIndex + 1}, Col ${colIndex + 1}`}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
      </div>
    </div>
  );
}

export default HorariosIndex;
