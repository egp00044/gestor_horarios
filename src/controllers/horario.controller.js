
import Horario from '../models/horario.models.js';
import User from '../models/user.models.js';
import Asignatura from '../models/asignatura.models.js';
import Itinerario from '../models/itinerario.models.js';
import bcrypt from 'bcryptjs';
import {createAccessToken} from '../libs/jwt.js';

/* 
    Obtengo un listado de todos los horarios
*/ 
export const getHorarios = async (req, res) => {
    try {
        let userId;


        if (req.user) {
            // Caso 1: Usuario registrado (usamos el ID de su token)
            userId = req.user.id;

        } else {
            // Caso 2: Usuario invitado (buscamos el ID del usuario maestro 'invitado')
            const invitado = await User.findOne({ role: 'invitado' });
            if (!invitado) return res.status(200).json([]); 
            userId = invitado._id;
        }
        

        const horarios = await Horario.find({ user: userId })
                .populate('user')
                .populate('asignaturas')
                .populate('itinerarios');

            res.json(horarios);

    } catch (error) {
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
            .populate('asignaturas')           // Trae todos los campos de las horarios
            .populate('itinerarios');


        //Devuelve la respuesta en formato JSON
        res.json(horarios);

    } catch (error) {
        // Manejo de errores si ocurre algo con la base de datos
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los horarios' });
    }
};


/* 
    Obtengo un único horario a partir del id recibido
*/ 
export const getHorario = async (req, res) => {
    // Obtiene el horario correspondiente al id recibido (si hubiera)
    const horario = await Horario.findById(req.params.id)
        .populate('asignaturas')
        .populate('itinerarios');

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

/* 
    Crea un nuevo horario con los datos recibidos
*/ 
export const createHorario = async (req, res) => {
  try {
  //  console.log("BODY RECIBIDO:", req.body);

    const { nombre, asignaturas, itinerarios } = req.body;

    if (!asignaturas || !Array.isArray(asignaturas) || asignaturas.length === 0) {
      return res.status(400).json({ message: "Debes enviar al menos una asignatura" });
    }

    if (!Array.isArray(itinerarios)) {
      return res.status(400).json({ message: "El campo itinerarios debe ser una lista válida (puede ir vacía)." });
    }

    let userId;

    if( req.user ){ 
        userId = req.user.id; 
    }else{
        const invitado = await User.findOne({ role: 'invitado' });
        if (!invitado) {return res.status(500).json({ message: 'No hay usuario invitado disponible' });}
        userId = invitado._id;
    }

    const nuevoHorario = new Horario({
        nombre: nombre || 'Horario sin nombre',
        asignaturas,
        itinerarios,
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
/* 
    Crear todos los horarios posibles con los datos introducidos 
*/ 
export const createHorariosPersonalizados = async (req, res) => {
  try {

    const { asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadas, preferencias } = req.body;
    console.log("PREFERENCIAS:", JSON.stringify(preferencias));


    const asignaturas = await Asignatura.find().lean();
    const itinerarios = await Itinerario.find().lean();

    console.log("EJEMPLO ASIGNATURA:", JSON.stringify(asignaturas[0]));
console.log("TIPO DE curso:", typeof asignaturas[0]?.curso, "VALOR:", asignaturas[0]?.curso);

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
    if (!Array.isArray(asignaturasDeseadas) || asignaturasDeseadas.length > 8) {
      return res.status(400).json({ message: "Se han seleccionado demasiadas asignaturas deseadas" });
    }

    if ( preferencias.tam == 0 ) {
      return res.status(400).json({ message: "Se han de seleccionar al menos 1 asignatura para crear el horario" });
    }

    if ( preferencias.tam > 8 ) {
      return res.status(400).json({ message: "No es posible cursas más de 8 asignaturas por cuatrimestre" });
    }

    const asignaturasDisponibles = totalAsignaturas - asignaturasCursadas.length - asignaturasExcluidas.length;
    if (asignaturasDisponibles <= 0) {
      return res.status(400).json({ message: "No quedan asignaturas disponibles para crear un horario (revisa cursadas/excluidas)." });
    }

    console.log("ASINGATURAS TOTALES: ",totalAsignaturas )

    console.log("ASINGATURAS CURSADAS: ",asignaturasCursadas.length )

    console.log("ASINGATURAS EXCLUIDA: ", asignaturasExcluidas.length )

    console.log("ASINGATURAS DISPONIBLES: ",asignaturasDisponibles )
    const tam_horario = Math.min(preferencias.tam, asignaturasDisponibles);
    const turnosPreferidos = (preferencias.turno || []).includes('todos') ? [] : (preferencias.turno || []);

    let userId;
    if (req.user) {
      userId = req.user.id;
    } else {
      const invitado = await User.findOne({ role: 'invitado' });
      if (!invitado) {
        return res.status(500).json({ message: 'No hay usuario invitado disponible' });
      }
      userId = invitado._id;
    }

    const LIMITE_SOLUCIONES = 5;
    const MAX_ITERACIONES_GRUPOS = 300;
    const MAX_COMBINACIONES_ASIGNATURAS_PROBADAS = 50; // tope para no colgar el server en espacios enormes

    // Fase  "pura": dada una combinación fija de asignaturas, hasta LIMITE_SOLUCIONES combinaciones de grupos
    const intentarGrupos = (grafo, combinacionFija, turnosPreferidosLocal, estricto) => {
        const generador = generadorGrupos(grafo, combinacionFija, turnosPreferidosLocal, estricto);
        const soluciones = [];
        const vistos = new Set();
        let iteraciones = 0;

        while (soluciones.length < LIMITE_SOLUCIONES && iteraciones < MAX_ITERACIONES_GRUPOS) {
            const siguiente = generador.next();
            iteraciones++;
            if (siguiente.done) break;

            const gruposElegidos = siguiente.value;
            const clave = combinacionFija.map(id => `${id}:${gruposElegidos[id]?.teoria}:${gruposElegidos[id]?.practica}`).join('|');

            if (!vistos.has(clave)) {
                vistos.add(clave);
                soluciones.push({ combinacion: combinacionFija, gruposElegidos });
            }
        }
        return soluciones;
    };

    // Fase 1 + Fase 2 fusionadas: recorre combinaciones de asignaturas (por peso) probando cada una en Fase 2.
    // 1ª pasada: turno estricto, agotando TODAS las combinaciones de asignaturas antes de rendirse.
    // 2ª pasada (solo si la 1ª no dio nada y hay turno preferido): repite las mismas combinaciones sin exigir turno.
    const buscarHorarioParaGrafo = (grafo, intentoGenerador) => {
        console.log("Entrando a buscarHorarioParaGrafo, nodos en grafo:", Object.keys(grafo).length);
        const candidatosProbados = [];

        const vistos = new Set();

        const generador = generadorHorarios(grafo, tam_horario, intentoGenerador, asignaturasCursadas);
        let iteraciones = 0;

        // Pasada 1: turno estricto
        while (iteraciones < MAX_COMBINACIONES_ASIGNATURAS_PROBADAS) {
            const siguiente = generador.next();
            if (siguiente.done) break;
            iteraciones++;

            const combinacion = siguiente.value.combinacion;
            const clave = [...combinacion].sort().join('|');
            if (vistos.has(clave)) continue;
            vistos.add(clave);
            candidatosProbados.push(combinacion);

            const soluciones = intentarGrupos(grafo, combinacion, turnosPreferidos, true);
            if (soluciones.length > 0) {
                return { combinacion, soluciones, turnoOmitido: false };
            }
        }

        // Pasada 2: ninguna combinación de asignaturas admitió turno estricto -> reintentamos
        // las mismas combinaciones ya probadas, esta vez sin exigir turno.
        if (turnosPreferidos.length > 0) {
            for (const combinacion of candidatosProbados) {
                const soluciones = intentarGrupos(grafo, combinacion, turnosPreferidos, false);
                if (soluciones.length > 0) {
                    return { combinacion, soluciones, turnoOmitido: true };
                }
            }
        }

        return null; // ninguna combinación de asignaturas de este grafo tiene grupos viables
    };

    let resultado = null;
    let prerequisitosOmitidos = false;
    let cursoOmitido = false;
    let asignaturasDeseadasAplicadas = [...asignaturasDeseadas];
    let grafo = null;

    const opcionesCursoRestringido = preferencias.curso.length > 0 ? [true, false] : [true];

    fasePrerrequisitos:
    for (const intentoGenerador of [0, 1]) {
        for (const cursoRestringido of opcionesCursoRestringido) {
            asignaturasDeseadasAplicadas = [...asignaturasDeseadas];

            while (true) {
                grafo = construirGrafos(asignaturas, asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadasAplicadas, preferencias, itinerarios, cursoRestringido);
                console.log("TAMAÑO GRAFO:", Object.keys(grafo).length, "TAM_HORARIO:", tam_horario, "intento:", intentoGenerador, "cursoRestringido:", cursoRestringido);

                resultado = buscarHorarioParaGrafo(grafo, intentoGenerador);
                console.log("Resultado encontrado:", !!resultado);

                if (resultado) break;
                if (asignaturasDeseadasAplicadas.length === 0) break;

                asignaturasDeseadasAplicadas = asignaturasDeseadasAplicadas.slice(0, -1);
            }

            if (resultado) {
                cursoOmitido = !cursoRestringido;
                prerequisitosOmitidos = intentoGenerador === 1;
                break fasePrerrequisitos;
            }
        }
    }

    if (!resultado) {
      return res.status(404).json({
        message: "No se ha encontrado ningún horario posible: ninguna combinación de asignaturas admite una asignación de grupos sin solapes, ni siquiera relajando curso, asignaturas deseadas y prerrequisitos."
      });
    }

    const { combinacion: combinacionElegida, soluciones, turnoOmitido } = resultado;

    const warnings = [];
    if (prerequisitosOmitidos) {
      warnings.push("Aviso: Se han pasado por alto los prerrequisitos de algunas asignaturas para poder generar un horario viable.");
    }
    console.log("aquiiii", cursoOmitido);
    if (cursoOmitido) {
      warnings.push("Aviso: Se ha omitido la restricción de curso preferido para poder completar el horario.");
    }
    if (turnoOmitido) {
      warnings.push("Aviso: No se pudo cumplir el turno preferido de forma estricta; se incluyen asignaturas de otros turnos.");
    }
    if (asignaturasDeseadas.length !== asignaturasDeseadasAplicadas.length) {
      warnings.push(`Aviso: Se han tenido que descartar ${asignaturasDeseadas.length - asignaturasDeseadasAplicadas.length} asignatura(s) deseada(s) por incompatibilidad horaria.`);
    }

    const horariosCompletos = soluciones.map(sol =>
        sol.combinacion.map(id => {
            const nodo = grafo[id];
            const grupoTeoria = sol.gruposElegidos[id]?.teoria ?? null;
            const grupoPractica = sol.gruposElegidos[id]?.practica ?? null;

            const opcionTeoria = nodo.opcionesTeoria.find(o => o.grupo === grupoTeoria);
            const opcionPractica = nodo.opcionesPractica.find(o => o.grupo === grupoPractica);

            return {
                ...nodo.datos,
                grupoTeoriaElegido: grupoTeoria,
                grupoPracticaElegido: grupoPractica,
                sesionesTeoria: opcionTeoria?.sesiones ?? [],
                sesionesPractica: opcionPractica?.sesiones ?? [],
            };
        })
    );

    res.json({
        horarios: horariosCompletos,
        grafo,
        tam_horario,
        prerequisitosOmitidos,
        cursoOmitido,
        turnoOmitido,
        asignaturasDeseadasAplicadas,
        asignaturasDeseadasDescartadas: asignaturasDeseadas.filter(id => !asignaturasDeseadasAplicadas.includes(id))
    });

  } catch (error) {
    console.error("Error al crear las configuraciones de asignaturas", error);
    res.status(500).json({ message: 'Error al crear las configuraciones de asignaturas' });
  }
};





















const construirGrafos = (asignaturas, asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadas, preferencias, itinerarios, cursoRestringido) => {
    const grafo = {};

    for(const asig of asignaturas){
        if(asignaturasCursadas.includes(String(asig._id))) continue;
        if(asignaturasExcluidas.includes(String(asig._id))) continue;      
        if(preferencias.cuatrimestre.length > 0 && !preferencias.cuatrimestre.includes(String(asig.cuatrimestre))) continue;
        if (cursoRestringido && preferencias.curso.length > 0 && !preferencias.curso.includes(String(asig.curso))) continue;
        if (preferencias.turno?.length > 0 && !preferencias.turno.includes('todos')) {
            if (asig.turno && !preferencias.turno.includes(asig.turno)) continue;
        }

        const peso = calcularPeso(asig, preferencias, asignaturasDeseadas);

        //solo nos interesa el solapamiento de teoria, las practicas son seleccionadas por el usario 
       const itinerariosTeoria = itinerarios.filter(itin =>
            String(itin.asignatura?._id || itin.asignatura) === String(asig._id) &&
            itin.modalidad === 'teoria'
        );
        const gruposTeoria = {};
        for (const itin of itinerariosTeoria) {
            const grupoLimpio = (itin.grupo || 'unico').trim();
            if (!gruposTeoria[grupoLimpio]) gruposTeoria[grupoLimpio] = { sesiones: [], turno: itin.turno };
            gruposTeoria[grupoLimpio].sesiones.push({
                dia: itin.dia?.trim(),
                hora_inicio: itin.hora_inicio?.trim(),
                hora_fin: itin.hora_fin?.trim()
            });
        }
        const opcionesTeoria = Object.entries(gruposTeoria).map(([grupo, { sesiones, turno }]) => ({ grupo, sesiones, turno }));



        const itinerariosPractica = itinerarios.filter(itin =>
            String(itin.asignatura?._id || itin.asignatura) === String(asig._id) &&
            itin.modalidad === 'practicas'
        );
        const gruposPractica = {};
        for (const itin of itinerariosPractica) {
            const grupoLimpio = (itin.grupo || 'unico').trim();
            if (!gruposPractica[grupoLimpio]) gruposPractica[grupoLimpio] = { sesiones: [], turno: itin.turno };
            gruposPractica[grupoLimpio].sesiones.push({
                dia: itin.dia?.trim(),
                hora_inicio: itin.hora_inicio?.trim(),
                hora_fin: itin.hora_fin?.trim()
            });
        }
        const opcionesPractica = Object.entries(gruposPractica).map(([grupo, { sesiones, turno }]) => ({ grupo, sesiones, turno }));


        grafo[asig._id] = {
            peso, 
            datos: asig,
            prerequisitos: (asig.prerequisitos || []).map(p => String(p)),
            opcionesTeoria,
            opcionesPractica,
        };
    }
    return grafo; 
}; 

/* LOS PESOS NO SON DEFINITIVOS EL CALCULO DE DIFICULTAD TAMPOCO */
const calcularPeso = (asig, preferencias, asignaturasDeseadas) =>{
    let peso = 0;

    if (asignaturasDeseadas.includes(String(asig._id))) peso += 10;

    //if (preferencias.turno.length > 0 && preferencias.turno.includes(String(asig.turno))) peso += 3;
    if (preferencias.curso.length > 0 && preferencias.curso.includes(String(asig.curso))) peso += 4;

    if (preferencias.dificultad.length === 0) {
        if (asig.dificultad === 'moderada') peso += 3;
        else if (asig.dificultad === 'media' || asig.dificultad === 'alta') peso += 2;
        else peso += 1;
    } else {
        if (preferencias.dificultad.includes(asig.dificultad)) peso += 3;
        else peso += 1;
    }

    return peso;
}


function* generadorHorarios(grafo, tam_horario, intento, asignaturasCursadas = []){
    function* backtrack(combinacion, cursadasEnHorario, horasOcupadas, gruposElegidos) {


        //CONDICIÓN DE ÉXITO 
        if (combinacion.length === tam_horario) {
            yield { combinacion: [...combinacion], gruposElegidos: { ...gruposElegidos } };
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
            if (!prerequisitosCumplidos && intento == 0) continue;

            //Podamos imposibilidad
            const restantes = candidatos.filter(c => !combinacion.includes(c));
            if (combinacion.length + restantes.length < tam_horario) break;

        
            // Si no tiene teoría cargada, la tratamos como "sin restricción" (grupo = null)
            const opciones = asig.opcionesTeoria.length > 0
                ? asig.opcionesTeoria
                : [{ grupo: null, sesiones: [] }];


            for (const opcion of opciones) {
                    const libre = opcion.sesiones.every(sesion =>
                    horasOcupadas.every(ocupada => !seSolapan(sesion, ocupada))
                );
                if (!libre) continue; // este grupo choca, probamos el otro grupo

                yield* backtrack(
                    [...combinacion, id],
                    cursadasEnHorario,
                    [...horasOcupadas, ...opcion.sesiones],  
                    { ...gruposElegidos, [id]: opcion.grupo }
                );
            }
        }
    }
    yield* backtrack([], asignaturasCursadas.map(String), [], []);
}

/*
    Dado un grafo y una combinación de asignaturas ya fija,
    genera todas las combinaciones posibles de grupos de teoría
    sin solapamiento horario entre ellas.
*/

function* generadorGrupos(grafo, combinacionFija, turnosPreferidos = [], estricto = true) {
    function* backtrack(index, horasOcupadas, gruposElegidos) {

        // CONDICIÓN DE ÉXITO: ya asignamos grupo a todas las asignaturas de la combinación
        if (index === combinacionFija.length) {
            yield { ...gruposElegidos };
            return;
        }

        const id = combinacionFija[index];
        const asig = grafo[id];

        const opcionesTeoria = asig.opcionesTeoria.length > 0 ? asig.opcionesTeoria : [{ grupo: null, sesiones: [], turno: null }];
        const opcionesPractica = asig.opcionesPractica.length > 0 ? asig.opcionesPractica : [{ grupo: null, sesiones: [], turno: null }];

        const cumpleTurno = (opcion) => {
            if (turnosPreferidos.length === 0) return true;
            if (!estricto) return true;
            if (opcion.turno === null) return true; // grupo sin itinerario cargado, no lo penalizamos
            return turnosPreferidos.includes(opcion.turno);
        };
    for (const opTeoria of opcionesTeoria) {
            if (!cumpleTurno(opTeoria)) continue;

            const libreTeoria = opTeoria.sesiones.every(sesion =>
                horasOcupadas.every(ocupada => !seSolapan(sesion, ocupada))
            );
            if (!libreTeoria) continue;

            for (const opPractica of opcionesPractica) {
                if (!cumpleTurno(opPractica)) continue;

                const ocupadasConTeoria = [...horasOcupadas, ...opTeoria.sesiones];
                const librePractica = opPractica.sesiones.every(sesion =>
                    ocupadasConTeoria.every(ocupada => !seSolapan(sesion, ocupada))
                );
                if (!librePractica) continue;

                yield* backtrack(
                    index + 1,
                    [...ocupadasConTeoria, ...opPractica.sesiones],
                    { ...gruposElegidos, [id]: { teoria: opTeoria.grupo, practica: opPractica.grupo } }
                );
            }
        }
    }
    yield* backtrack(0, [], {});
}

const HORA_A_MIN = (hora) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

const seSolapan = (a, b) => {
  if (a.dia !== b.dia) return false;
  const inicioA = HORA_A_MIN(a.hora_inicio), finA = HORA_A_MIN(a.hora_fin);
  const inicioB = HORA_A_MIN(b.hora_inicio), finB = HORA_A_MIN(b.hora_fin);
  return inicioA < finB && inicioB < finA; // solape estricto de intervalos
};

