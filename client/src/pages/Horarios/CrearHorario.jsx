import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AsignaturaContext } from '../../context/AsignaturaContext';
import { useAuth } from '../../context/AuthContext';
import { crearHorarioRequest } from '../../api/horario'; // Asegúrate de tener esta función

function CrearHorario() {
  const { asignaturas, cargarAsignaturas } = useContext(AsignaturaContext);
  const { user, isAuthenticated } = useAuth();
  const [asignaturaSeleccionada, setAsignaturaSeleccionada] = useState('');
  const [nombreHorario, setNombreHorario] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      cargarAsignaturas();
    }
  }, [isAuthenticated]);

  const handleChangeAsignatura = (e) => {
    setAsignaturaSeleccionada(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!asignaturaSeleccionada) {
      alert("Selecciona una asignatura primero.");
      return;
    }

    const nuevoHorario = {
      asignaturas: [asignaturaSeleccionada],
    };

    // Solo incluye el nombre si fue completado
    if (nombreHorario.trim() !== '') {
      nuevoHorario.nombre = nombreHorario;
    }

    try {
      await crearHorarioRequest(nuevoHorario);
      alert("Horario creado correctamente.");
      navigate('/horarios');
    } catch (error) {
      console.error(error);
      alert("Hubo un error al crear el horario_.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1>Crear Horario</h1>

      <label htmlFor="nombre">Nombre del horario (opcional):</label>
      <div>
        <input
          type="text"
          id="nombre"
          className="input-estilo"
          value={nombreHorario}
          onChange={(e) => setNombreHorario(e.target.value)}
          placeholder="Ej: Horario de Matemáticas"
        />
      </div>

      <label htmlFor="asignatura">Selecciona una asignatura:</label>
      <select
        id="asignatura"
        value={asignaturaSeleccionada}
        onChange={handleChangeAsignatura}
      >
        <option value="">-- Selecciona una asignatura --</option>
        {asignaturas.map((asignatura) => (
          <option key={asignatura._id} value={asignatura._id}>
            {asignatura.nombre}
          </option>
        ))}
      </select>

      <br /><br />
      <button type="submit">Crear horario</button>
    </form>
  );
}

export default CrearHorario;
