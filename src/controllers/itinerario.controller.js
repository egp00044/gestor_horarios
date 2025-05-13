import Itinerario from '../models/itinerario.models.js';
import bcrypt from 'bcryptjs';
import {createAccessToken} from '../libs/jwt.js';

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
            asignatura: req.asignatura.id
        })
            .populate('asignatura');           // Trae todos los campos de las horarios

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
        const { asignaturaId } = req.params;
        const { turno } = req.query; 

        // Validación básica
        if (!asignaturaId || !turno) {
            return res.status(400).json({ message: 'Faltan parámetros: asignaturaId o turno' });
        }

        // Buscar itinerarios por asignatura y turno
        const itinerarios = await Itinerario.find({
            asignatura: asignaturaId,
        }).populate('asignatura');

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
        const { asignaturaId } = req.params;
        const { modalidad } = req.query; 

        // Validación básica
        if (!asignaturaId || !modalidad) {
            return res.status(400).json({ message: 'Faltan parámetros: asignaturaId o modalidad' });
        }

        // Buscar itinerarios por asignatura y modalidad
        const itinerarios = await Itinerario.find({
            asignatura: asignaturaId,
        }).populate('asignatura');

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
        const { asignaturaId } = req.params;
        const { turno, modalidad } = req.query; 

        // Validación básica
        if (!asignaturaId || !turno || !modalidad) {
            return res.status(400).json({ message: 'Faltan parámetros: asignaturaId o turno o modalidad' });
        }

        // Buscar itinerarios por asignatura, turno y modalidad
        const itinerarios = await Itinerario.find({
            asignatura: asignaturaId,
        }).populate('asignatura');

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
    const {asignatura,dia,hora_inicio,hora_fin, turno,modalidad,} = req.body;

    // Creo el objeto 
    const nuevoItinerario = new Itinerario({
        asignatura: req.asignatura.id,
        dia,
        hora_inicio,
        hora_fin, 
        turno,
        modalidad
    });
    
    // Guardo el nuevo Itinerario 
    const guardaItinerario = await nuevoItinerario.save();

    //Devuelve el respuesta en formato JSON
    res.json(guardaItinerario); 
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
    const itinerario = await itinerario.findByIdAndDelete(req.params.id);

    // En caso de no obtener el itinerario de el BBDD reportar el error
    if(!itinerario) 
        return res.status(404).json({message: 'itinerario no hallado'});    
    
    // Devuelve el éxito de el operación
    return res.sendStatus(204);
};

export const getItinerarioFiltrado = async (req, res) => {
    try {
        const { asignaturaId } = req.params;
        const { turno, modalidad } = req.query;

        if (!asignaturaId) {
            return res.status(400).json({ message: 'Falta el parámetro: asignaturaId' });
        }

        const filtro = { asignatura: asignaturaId };

        if (turno) filtro.turno = turno.toLowerCase();
        if (modalidad) filtro.modalidad = modalidad.toLowerCase();

        const itinerarios = await Itinerario.find(filtro).populate('asignatura');

        res.json(itinerarios);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los itinerarios' });
    }
};