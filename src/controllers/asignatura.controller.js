import Asignatura from '../models/asignatura.models.js';
import bcrypt from 'bcryptjs';
import {createAccessToken} from '../libs/jwt.js';

/* 
    Obtengo un listado de todas las asignaturas
*/ 
export const getAsignaturas = async (req, res) => {
    try {
        //Obtiene todas las asignaturas de la base de datos
        const asignaturas = await Asignatura.find().populate('itinerarios_detallados').sort({ 
            curso: 1,         // Primero ordena por curso: 1, 2, 3, 4
            cuatrimestre: 1   // Luego desempata por cuatrimestre: '1' primero, luego '2'
            });


        //Devuelve la respuesta en formato JSON
        res.json(asignaturas);

    } catch (error) {
        // Manejo de errores si ocurre algo con la base de datos
        console.error(error);
        res.status(500).json({ message: 'Error al obtener las asignaturas' });
    }
};

/* 
    Crea una nueva asignatura con los datos recibidos
*/ 
export const createAsignatura = async (req, res) => {
    // Obtengo los datos de la nueva asignatura
    const {nombre,curso,creditos,dificultad, cuatrimestre,} = req.body;

    // Creo el objeto 
    const nuevaAsignatura = new Asignatura({
        nombre,
        curso,
        creditos,
        dificultad, 
        cuatrimestre,
        user: req.user.id
    });
    
    // Guardo la nueva asignatura 
    const guardaAsignatura = await nuevaAsignatura.save();

    //Devuelve la respuesta en formato JSON
    res.json(guardaAsignatura); 
};

/* 
    Obtengo una única asignatura a partir del id recibido
*/ 
export const getAsignatura = async (req, res) => {
    // Obtiene la asignatura correspondiente al id recibido (si la hubiera)
    const asignatura = await Asignatura.findById(req.params.id);

    // En caso de no obtener la asignatura de la BBDD reportar el error
    if(!asignatura) 
        return res.status(404).json({message: 'Asignatura no hallada'});

    //Devuelve la respuesta en formato JSON
    res.json(asignatura);
};

/*
    Obtengo todas las asignaturas asociadas a un horario dado
*/
export const getAsignaturasPorHorario = async (req, res) => {
    try{
        const horarios = await Horario.find()
            .populate('asignaturas') 
            res.json(horarios);
    } catch (error) {
    res.status(500).json({ message: 'Error al obtener horarios' });
    }
};

/* 
    Actualizo la asignatura correspondiente al id recibido
*/ 
export const updateAsignatura = async (req, res) => {
    // Obtiene la asignatura correspondiente al id recibido (si la hubiera)
    // Actualizo la asignatura con los nuevos datos
    const asignatura = await Asignatura.findByIdAndUpdate(req.params.id, req.body, {
        new: true
    });

    // En caso de no obtener la asignatura de la BBDD reportar el error
    if(!asignatura) 
        return res.status(404).json({message: 'Asignatura no hallada'});

    //Devuelve la respuesta en formato JSON
    res.json(asignatura);
};

/* 
    Elimino la asignatura correspondiente al id recibido
*/ 
export const deleteAsignatura = async (req, res) => {
    // Obtiene la asignatura correspondiente al id recibido (si la hubiera)
    // Elimino la asignatura
    const asignatura = await Asignatura.findByIdAndDelete(req.params.id);

    // En caso de no obtener la asignatura de la BBDD reportar el error
    if(!asignatura) 
        return res.status(404).json({message: 'Asignatura no hallada'});    
    
    // Devuelve el éxito de la operación
    return res.sendStatus(204);
};