import Itinerario from '../models/itinerario.models.js';
import Horario from '../models/horario.models.js';
import bcrypt from 'bcryptjs';
import {createAccessToken} from '../libs/jwt.js';

import mongoose from 'mongoose'; 
/* 
    Obtengo un listado de todos los itinerarioss de el base de datos
*/ 
export const getItinerarios = async (req, res) => {
    try {
        //Obtiene todos los itinerarios de el base de datos
        const itinerarios = await Itinerario.find();

        //Devuelve el respuesta en formato JSON
        res.json(itinerarios);

    } catch (error) {
        // Manejo de errores si ocurre algo con el base de datos
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los itinerarios' });
    }
};

/* 
    Obtengo un listado de todos los itinerarios de una asignatura 
*/ 
export const getItinerarioPorAsignatura = async (req, res) => {
    try {
        //Obtiene todos los itinerarios de la base de datos
        const itinerarios = await Itinerario.find({
            asignatura: req.params.asignaturaId
        });        // Trae todos los campos de las horario

        //Devuelve la respuesta en formato JSON
        res.json(itinerarios);

    } catch (error) {
        // Manejo de errores si ocurre algo con la base de datos
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los itinerarios' });
    }
};


    /* 
        Obtengo un listado de todos los itinerarios de una horario 
    */ 
    export const getItinerariosPorHorario = async (req, res) => {
        try {
            // Obtengo el horario recibido 
            const { horarioId } = req.params;
            const horario  = await Horario.findById(horarioId);
            if (!horario) {
                return res.status(404).json({ message: 'Horario no encontrado' });
            }

            // Extraigo los ids de las asignaturas que componen el horario
            const asignaturaIds = horario.asignaturas.map(asig => asig._id);
            if (!asignaturaIds || asignaturaIds.length === 0){
                return res.status(404).json({ message: 'Asignaturas no encontradas' });
            }

            //Obtiene todos los itinerarios de la base de datos
            const itinerarios = await Itinerario.find({
                asignatura:{ $in: asignaturaIds }
            }).populate('asignatura'); 

            //Devuelve la respuesta en formato JSON
            res.json(itinerarios);

        } catch (error) {
            // Manejo de errores si ocurre algo con la base de datos
            console.error(error);
            res.status(500).json({ message: 'Error al obtener los itinerarios' });
        }
    };



/* 
    Obtengo un listado del itinerario por asignatura y turno 
*/ 
export const getItinerarioPorTurno = async (req, res) => {
    try {
        const { turno, asignaturaId } = req.params;

        // Validación básica
        if (!asignaturaId || !turno) {
            return res.status(400).json({ message: 'Faltan parámetros: asignaturaId o turno' });
        }

        // Buscar itinerarios por asignatura y turno
        const itinerarios = await Itinerario.find({
            asignatura: asignaturaId,
            turno: turno,
        });

        res.json(itinerarios);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los itinerarios por turno' });
    }
};

/* 
    Obtengo un listado del itinerario por asignatura y modalidad 
*/ 
export const getItinerarioPorModalidad = async (req, res) => {
    try {
        const { modalidad, asignaturaId } = req.params;

        // Validación básica
        if (!asignaturaId || !modalidad) {
            return res.status(400).json({ message: 'Faltan parámetros: asignaturaId o modalidad' });
        }

        // Buscar itinerarios por asignatura y modalidad
        const itinerarios = await Itinerario.find({
            asignatura: asignaturaId,
            modalidad: modalidad,
        });

        res.json(itinerarios);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los itinerarios por modalidad' });
    }
};

/* 
    Obtengo un listado del itinerario por asignatura, modalidad y turno
*/ 
export const getItinerarioPorTurnoModalidad = async (req, res) => {
    try {
        const { turno, modalidad, asignaturaId } = req.params;

        // Validación básica
        if (!asignaturaId || !turno || !modalidad) {
            return res.status(400).json({ message: 'Faltan parámetros: asignaturaId o turno o modalidad' });
        }

        // Buscar itinerarios por asignatura, turno y modalidad
        const itinerarios = await Itinerario.find({
            turno: turno, 
            modalidad: modalidad,
            asignatura: asignaturaId,
        });

        res.json(itinerarios);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los itinerarios por turno y modalidad' });
    }
};



/* 
    Crea un nuevo Itinerario con los datos recibidos
*/ 
export const createItinerario = async (req, res) => {
    // Obtengo los datos de el nuevo Itinerario
     const { asignatura, dia, hora_inicio, hora_fin, turno, modalidad } = req.body;

    // Validación básica para asegurar que los campos no estén vacíos
    if (!asignatura || !dia || !hora_inicio || !hora_fin || !turno || !modalidad) {
        return res.status(400).json({ message: 'Faltan datos necesarios' });
    }

    // Verifica si el asignatura es un ObjectId válido
    if (!mongoose.Types.ObjectId.isValid(asignatura)) {
        return res.status(400).json({ message: 'El ID de la asignatura no es válido' });
    }

    // Creo el objeto 
    const nuevoItinerario = new Itinerario({
        asignatura,
        dia,
        hora_inicio,
        hora_fin, 
        turno,
        modalidad
    });
    
    try {
        const guardaItinerario = await nuevoItinerario.save();
        res.json(guardaItinerario);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al guardar el itinerario' });
    }
};

/* 
    Obtengo una única Itinerario a partir del id recibido
*/ 
export const getItinerario = async (req, res) => {
    // Obtiene el Itinerario correspondiente al id recibido (si lo hubiera)
    const itinerario = await Itinerario.findById(req.params.id);

    // En caso de no obtener el itinerario de el BBDD reportar el error
    if(!itinerario) 
        return res.status(404).json({message: 'itinerario no hallado'});

    //Devuelve el respuesta en formato JSON
    res.json(itinerario);
};

/* 
    Actualizo el Itinerario correspondiente al id recibido
*/ 
export const updateItinerario = async (req, res) => {
    // Obtiene el Itinerario correspondiente al id recibido (si el hubiera)
    // Actualizo el Itinerario con los nuevos datos
    const itinerario = await Itinerario.findByIdAndUpdate(req.params.id, req.body, {
        new: true
    });

    // En caso de no obtener el itinerario de el BBDD reportar el error
    if(!itinerario) 
        return res.status(404).json({message: 'itinerario no hallado'});

    //Devuelve el respuesta en formato JSON
    res.json(itinerario);
};

/* 
    Elimino el itinerario correspondiente al id recibido
*/ 
export const deleteItinerario = async (req, res) => {
    // Obtiene el itinerario correspondiente al id recibido (si el hubiera)
    // Elimino el itinerario
    const itinerario = await Itinerario.findByIdAndDelete(req.params.id); // Reemplaza 'itinerario' por 'Itinerario'

    // En caso de no obtener el itinerario de el BBDD reportar el error
    if(!itinerario) 
        return res.status(404).json({message: 'itinerario no hallado'});    
    
    // Devuelve el éxito de el operación
    return res.sendStatus(204);
};
