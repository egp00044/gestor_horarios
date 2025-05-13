import {Router} from "express";
import { authRequired } from "../middlewares/validateToken.js";
import {
    getItinerarios,
    getItinerarioPorAsignatura,
    getItinerarioPorTurno,
    getItinerarioPorModalidad,
    getItinerarioPorTurnoModalidad,
    createItinerario,
    getItinerario,
    updateItinerario,
    deleteItinerario,
    getItinerarioFiltrado, 
} from "../controllers/itinerario.controller.js";

const router = Router();

// Rutas de itinerarios
router.get('/itinerarios', getItinerarios); // Lista todos los itinerarios
router.get('/itinerarios', getItinerarioFiltrado); // Filtrado por asignatura, turno, modalidad

// Rutas con parámetros específicos
router.get('/itinerarios/asignatura', getItinerarioPorAsignatura); // Filtra por asignatura
router.get('/itinerarios/turno', getItinerarioPorTurno); // Filtra por turno
router.get('/itinerarios/modalidad', getItinerarioPorModalidad); // Filtra por modalidad
router.get('/itinerarios/turno/modalidad', getItinerarioPorTurnoModalidad); // Filtra por turno y modalidad

// Rutas para gestionar itinerarios
router.post('/itinerario', authRequired, createItinerario); // Crear itinerario
router.get('/itinerario/:id', getItinerario); // Obtener un itinerario por id
router.put('/itinerario/:id', authRequired, updateItinerario); // Actualizar itinerario
router.delete('/itinerario/:id', authRequired, deleteItinerario); // Eliminar itinerario

export default router;