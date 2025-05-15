import React, { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { HorarioContext } from '../../context/HorarioContext';
import { AsignaturaContext } from '../../context/AsignaturaContext';
import { ItinerarioContext } from '../../context/ItinerarioContext';
import { useAuth } from '../../context/AuthContext';

function CrearHorario() {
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

    return(
        hola
    );

}

export default CrearHorario;