
import Horario from '../models/horario.models.js';
import User from '../models/user.models.js';
import Asignatura from '../models/asignatura.models.js';
import bcrypt from 'bcryptjs';
import {createAccessToken} from '../libs/jwt.js';

/* 
    Obtengo un listado de todos los horarios
*/ 
export const getHorarios = async (req, res) => {
    try {
        let userId;

    //    console.log("Usuario detectado:", req.user); // Aquí DEBE aparecer el objeto si el middleware hizo su trabajo

        if (req.user) {
            // Caso 1: Usuario registrado (usamos el ID de su token)
            userId = req.user.id;
     //       console.log("Id del usuario:", userId); // Aquí DEBE aparecer el objeto si el middleware hizo su trabajo

        } else {
            // Caso 2: Usuario invitado (buscamos el ID del usuario maestro 'invitado')
            const invitado = await User.findOne({ role: 'invitado' });
            if (!invitado) return res.status(200).json([]); 
            userId = invitado._id;
        }
            
        //Obtiene todos los horarios de la base de datos
        const horarios = await Horario.find({ user: userId }).populate('user');

    //    console.log("Horarios del usuario:", horarios); // Aquí DEBE aparecer el objeto si el middleware hizo su trabajo


        //Devuelve la respuesta en formato JSON
        res.json(horarios);

    } catch (error) {
        // Manejo de errores si ocurre algo con la base de datos
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los horarios' });
    }
};

/* 
    Obtengo un listado de todos los horarios de un usuario 
*/ 
export const getHorariosPorUsuario = async (req, res) => {
    try {
        //Obtiene todos los horarios de la base de datos
        const horarios = await Horario.find({
            user: req.user.id
        })
            .populate('user', 'username email') // Trae solo username y email del usuario
            .populate('asignaturas');           // Trae todos los campos de las horarios

        //Devuelve la respuesta en formato JSON
        res.json(horarios);

    } catch (error) {
        // Manejo de errores si ocurre algo con la base de datos
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los horarios' });
    }
};


/* 
    Crea un nuevo horario con los datos recibidos
*/ 
export const createHorario = async (req, res) => {
  try {
  //  console.log("BODY RECIBIDO:", req.body);

    const { nombre, asignaturas } = req.body;

    if (!asignaturas || !Array.isArray(asignaturas) || asignaturas.length === 0) {
      return res.status(400).json({ message: "Debes enviar al menos una asignatura" });
    }

    let userId;

    if( req.user ){ 
   //      console.log("USUARIO DECODIFICADO:", req.user);
        //Usuario logeado
        userId = req.user.id; 
    }else{
     //   console.log("INVITADO");
        //Usuario no logueado -> invitado 
        const invitado = await User.findOne({ role: 'invitado' });
    //    console.log(" - USUARIO DECODIFICADO", invitado);
        if (!invitado) {
            return res.status(500).json({ message: 'No hay usuario invitado disponible' });
        }
        userId = invitado._id;
    }

    const nuevoHorario = new Horario({
        nombre: nombre || 'Horario sin nombre',
        asignaturas,
        user: userId,
    });

    const horarioCreado = await Horario.create(nuevoHorario);
    res.json(horarioCreado);

  } catch (error) {
    console.error("Error al crear el horario:", error);
    res.status(500).json({ message: 'Error al crear el horario' });
  }
};


/* 
    Crear todos los horarios posibles con los datos introducidos 
*/ 
export const createHorariosPersonalizados = async (req, res) => {
  try {

    const { asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadas, asignaturas, preferencias } = req.body;

    console.log("BODY RECIBIDO:", preferencias);

    if (!Array.isArray(asignaturas)) {
      return res.status(400).json({ message: "El campo asignaturas debe ser una lista válida." });
    }
    const totalAsignaturas = asignaturas.length;

    if (!Array.isArray(asignaturasCursadas) || asignaturasCursadas.length === totalAsignaturas) {
      return res.status(400).json({ message: "Ya ha cursado todas las asignaturas" });
    }
    if (!Array.isArray(asignaturasExcluidas) || asignaturasExcluidas.length === totalAsignaturas) {
      return res.status(400).json({ message: "No puede crearse un horario sin asignaturas" });
    }
    if (!Array.isArray(asignaturasDeseadas) || asignaturasDeseadas.length >= 15) {
        return res.status(400).json({ message: "Se han seleccionado demaiadas asignaturas deseadas" });
    }


    let userId;
    if( req.user ){ 
        userId = req.user.id; 
    }else{
        const invitado = await User.findOne({ role: 'invitado' });
        if (!invitado) {
            return res.status(500).json({ message: 'No hay usuario invitado disponible' });
        }
        userId = invitado._id;
    }

    const grafo = construirGrafos(asignaturas, asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadas, preferencias);
    console.log("GRAFO CONSTRUIDO:");


    const tam_horario = 10;
    const generador = generadorHorarios(grafo, tam_horario);

    // Primeras 5 soluciones
    const soluciones = [];
    for (let i = 0; i < 5; i++) {
        const siguiente = generador.next();
        if (siguiente.done) break;
        soluciones.push(siguiente.value);
    }

    const nombresAsignaturas = soluciones.map(solucion =>
        solucion.map(id => grafo[id].datos.nombre)
    );
    res.json(nombresAsignaturas);

  } catch (error) {
    console.error("Error al crear las configuraciones de asignaturas", error);
    res.status(500).json({ message: 'Error al crear las configuraciones de asignaturas' });
  }
};


const construirGrafos = (asignaturas, asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadas, preferencias) => {
    const grafo = {};

    for(const asig of asignaturas){
        if(asignaturasCursadas.includes(asig._id)) continue;
        if(asignaturasExcluidas.includes(asig._id)) continue;
        if(preferencias.cuatrimestre !== 'todos' && asig.cuatrimestre !== preferencias.cuatrimestre) continue;
        
        const peso = calcularPeso(asig, preferencias, asignaturasDeseadas);

        grafo[asig._id] = {
            peso, 
            datos: asig,
            prerequisitos: asig.prerequisitos.map(p => String(p)),        
        };
    }
    return grafo; 
}; 

const calcularPeso = (asig, preferencias, asignaturasDeseadas) =>{
    let peso = 0;

    if (asignaturasDeseadas.includes(String(asig._id))) peso += 5;

    if (asig.turno === preferencias.turno) peso += 3;

    if (asig.curso === preferencias.curso) peso += 3;

    if(preferencias.dificultad === 'todos'){
        if (asig.dificultad === 'baja' || asig.dificultad === 'critica') peso += 1;
        else if (asig.dificultad === 'media' || asig.dificultad === 'alta') peso += 2;
        else peso += 3;
    }else{
        if (asig.dificultad === preferencias.dificultad) peso += 3;
        else peso += 1;

    }

    return peso;
}


function* generadorHorarios(grafo, tam_horario=10){
    function* backtrack(combinacion, cursadasEnHorario) {

        //CONDICIÓN DE ÉXITO 
        if(combinacion.length === tam_horario ){
            yield [...combinacion];
            return;   
        }

        //SELECCIÓN DE CANDIDATOS
        const candidatos = Object.keys(grafo)
        .filter(id => !combinacion.includes(id)) //no se repiten asignaturas
        .sort((a,b) => grafo[b].peso - grafo[a].peso); //ordenamos por peso descendente 


        //EXPLORACIÓN 
        for(const id of candidatos){
            const asig = grafo[id];

            //Podamos si no cumplen los requisitos 
            const prerequisitosCumplidos = asig.prerequisitos.every(preId =>
                cursadasEnHorario.includes(preId) || combinacion.includes(preId)
            );
            if (!prerequisitosCumplidos) continue;

            //Podamos imposibilidad
            const restantes = candidatos.filter(c => !combinacion.includes(c));
            if (combinacion.length + restantes.length < tam_horario) break;


            // Aleatoriedad para aportar diversidad 
            const pesoMaximo = grafo[candidatos[0]].peso; // peso del mejor candidato
            const esMuyBuenCandidato = asig.peso >= pesoMaximo * 0.9; // top 10% de peso

            if (!esMuyBuenCandidato && Math.random() < 0.8) continue; // 80% de saltarlo
            // ──────────────────────────────────────────────────────────


            yield* backtrack(
                [...combinacion, id],  // añadimos id a la combinación
                cursadasEnHorario      // las cursadas no cambian
            );
        }
    }
    yield* backtrack([], []);
}



/* 
    Obtengo un único horario a partir del id recibido
*/ 
export const getHorario = async (req, res) => {
    // Obtiene el horario correspondiente al id recibido (si hubiera)
    const horario = await Horario.findById(req.params.id);

    // En caso de no obtener el horario de la BBDD reportar el error
    if(!horario) 
        return res.status(404).json({message: 'Horario no hallado'});

    //Devuelve la respuesta en formato JSON
    res.json(horario);
};

/* 
    Actualizo el horario correspondiente al id recibido
*/ 
export const updateHorario = async (req, res) => {
    try{

     //   console.log("ACTUALIZAMOS EL HORARIO");

        // Verifica que el ID de las asignaturas proporcionadas es válido
        const { asignaturas } = req.body;

      //  console.log("Informacion recibida ", req.body);

        // si vamos a actualizar las asginaturas del horario todas ellas deben existir en la base de datos
        if (asignaturas && asignaturas.length > 0) {
            const foundAsignaturas = await Asignatura.find({ '_id': { $in: asignaturas } });
            
            // Si no se encuentran todas las asignaturas, enviar un error
            if (foundAsignaturas.length !== asignaturas.length) {
                return res.status(400).json({ message: 'Una o más asignaturas no existen.' });
            }
        }

        // Obtiene el horario correspondiente al id recibido (si hubiera)
        // Actualizo el horario con los nuevos datos
        const horario = await Horario.findByIdAndUpdate(req.params.id, req.body, {
            new: true
        });

        // En caso de no obtener el horario de la BBDD reportar el error
        if(!horario) 
            return res.status(404).json({message: 'Horario no hallado'});

        //Devuelve la respuesta en formato JSON
        res.json(horario);

    }catch (error) {
        console.error(error);cualquier
        res.status(500).json({ message: 'Error al actualizar el horario' });
    }
};

/* 
    Elimino el horario correspondiente al id recibido
*/ 
export const deleteHorario = async (req, res) => {  
    try{  
        console.log("BORRAMOS EL HORARIO");

        // Usamos req.params.id porque en la ruta pusiste '/horario/:id'
       console.log("Eliminando horario con ID: ", req.params.id);

        // Si es un invitado (req.user es null gracias al middleware opcional)
        if (!req.user) {
            return res.status(403).json({ message: "Los invitados no pueden borrar datos del servidor" });
        }


        // Si está autenticado, borramos solo si el horario le pertenece
        const horario = await Horario.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id // Seguridad extra: solo borra si es SUYO
        });

        // En caso de no obtener la horario de la BBDD reportar el error
        if(!horario) 
            return res.status(404).json({message: 'Horario no hallado'});    
        
        // Devuelve el éxito de la operación
        return res.sendStatus(204);
    }catch(error){
        return res.status(500).json({ message: "Error interno al eliminar un horario" });
    }
}