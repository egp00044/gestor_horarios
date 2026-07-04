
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

    const { asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadas, asignaturas, preferencias, itinerarios } = req.body;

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
      return res.status(400).json({ message: "Se han seleccionado demasiadas asignaturas deseadas" });
    }

    const asignaturasDisponibles = totalAsignaturas - asignaturasCursadas.length - asignaturasExcluidas.length;
    console.log("TOTAL  ASIGNATURAS", asignaturasDisponibles);
    console.log("TOTAL  ASIGNATURAS", totalAsignaturas);
    console.log("TOTAL  CURSADAS", asignaturasCursadas.length);
    console.log("TOTAL  EXCLUIDAS", asignaturasExcluidas.length);
    if (asignaturasDisponibles <= 0) {
      return res.status(400).json({ message: "No quedan asignaturas disponibles para crear un horario (revisa cursadas/excluidas)." });
    }
    const tam_horario = Math.min(preferencias.tam, asignaturasDisponibles);
    const turnosPreferidos = (preferencias.turno || []).includes('todos') ? [] : (preferencias.turno || []);

    console.log("TAMAÑO DEL HORARIO", tam_horario);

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

    const MAX_ITERACIONES_GENERADOR = 300;
    const LIMITE_SOLUCIONES = 5;

    // FASE 1: obtiene una única combinación válida de asignaturas (la primera que encuentra el backtracking)
    const obtenerCombinacionUnica = (grafo, intentoGenerador) => {
        const generador = generadorHorarios(grafo, tam_horario, intentoGenerador, asignaturasCursadas);
        const siguiente = generador.next();
        if (siguiente.done) return null;
        return siguiente.value.combinacion;
    };

    // FASE 1 (alternativa): obtiene varias combinaciones válidas y distintas de asignaturas
    const obtenerCombinacionesMultiples = (grafo, intentoGenerador, maxCombinaciones = 20) => {
        const generador = generadorHorarios(grafo, tam_horario, intentoGenerador, asignaturasCursadas);
        const combinaciones = [];
        const vistos = new Set();
        let iteraciones = 0;
        const LIMITE_INTENTOS = maxCombinaciones * 10; // margen para descartar duplicados

        while (combinaciones.length < maxCombinaciones && iteraciones < LIMITE_INTENTOS) {
            const siguiente = generador.next();
            iteraciones++;
            if (siguiente.done) break;

            const clave = [...siguiente.value.combinacion].sort().join('|');
            if (!vistos.has(clave)) {
                vistos.add(clave);
                combinaciones.push(siguiente.value.combinacion);
            }
        }
        return combinaciones;
    };

    // FASE 2: dada una combinación fija, genera hasta MAX_ITERACIONES_GENERADOR combinaciones ÚNICAS de grupos
    const generarCombinacionesDeGrupos = (grafo, combinacionFija, turnosPreferidos) => {
        const intentar = (estricto) => {
            const generador = generadorGrupos(grafo, combinacionFija, turnosPreferidos, estricto);
            const soluciones = [];
            const vistos = new Set();
            let iteraciones = 0;

            while (soluciones.length < LIMITE_SOLUCIONES && iteraciones < MAX_ITERACIONES_GENERADOR) {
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

        let soluciones = intentar(true);
        console.log("SOLUCIONES ESTRICTAS (turno):", soluciones.length);

        let turnoOmitido = false;

        if (soluciones.length === 0 && turnosPreferidos.length > 0) {
            soluciones = intentar(false);
            turnoOmitido = true;
            console.log("Fallback activado, turno omitido");
        }

        return { soluciones, turnoOmitido };
    };

    let combinacionFija = null;
    let soluciones = [];
    let prerequisitosOmitidos = false;
    let cursoOmitido = false;
    let turnoOmitido = false;
    let asignaturasDeseadasAplicadas = [...asignaturasDeseadas];
    let grafo = null;

    const opcionesCursoRestringido = preferencias.curso.length > 0 ? [true, false] : [true];

    // FASE exterior: primero con prerrequisitos exigidos (0), y solo si se agota del todo, sin exigirlos (1)
    fasePrerrequisitos:
    for (const intentoGenerador of [0, 1]) {
        for (const cursoRestringido of opcionesCursoRestringido) {
            asignaturasDeseadasAplicadas = [...asignaturasDeseadas]; // reinicia el peso de deseadas al empezar cada fase

            const asignaturasOrdenadasPorCurso = [...asignaturas].sort((a, b) => a.curso - b.curso);
            // FASE interior: relaja las deseadas de menor a mayor prioridad
            while (true) {
                grafo = construirGrafos(asignaturasOrdenadasPorCurso, asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadasAplicadas, preferencias, itinerarios, cursoRestringido);
                console.log("TAMAÑO GRAFO:", Object.keys(grafo).length, "TAM_HORARIO:", tam_horario);

                combinacionFija = obtenerCombinacionUnica(grafo, intentoGenerador);
                console.log("COMBINACION FIJA LENGTH:", combinacionFija ? combinacionFija.length : null);

                if (combinacionFija) break;
                if (asignaturasDeseadasAplicadas.length === 0) break; // ya no queda peso que quitar

                asignaturasDeseadasAplicadas = asignaturasDeseadasAplicadas.slice(0, -1);
            }

            if (combinacionFija) {
                cursoOmitido = !cursoRestringido;
                prerequisitosOmitidos = intentoGenerador === 1;
                break fasePrerrequisitos; // corta las 3 fases de golpe en cuanto hay resultado
            }
        }
    }

    if (!combinacionFija) {
      return res.status(404).json({
        message: "No se ha encontrado ningún horario posible, ni siquiera ignorando los prerrequisitos. Revisa los filtros y las asignaturas seleccionadas e inténtalo de nuevo."
      });
    }

    combinacionFija.forEach(id => {
        const nodo = grafo[id];
        const teoriaValidas = nodo.opcionesTeoria.filter(op =>
            preferencias.turno.length === 0 || op.turno === null || preferencias.turno.includes(op.turno)
        );
        console.log(`${nodo.datos.nombre}: ${teoriaValidas.length} opciones de teoría en turno permitido de ${nodo.opcionesTeoria.length} totales`);
     
        const practicaValidas = nodo.opcionesPractica.filter(op =>
            preferencias.turno.length === 0 || op.turno === null || preferencias.turno.includes(op.turno)
        );
        console.log(`${nodo.datos.nombre}: ${practicaValidas.length} opciones de prácticas en turno permitido de ${nodo.opcionesPractica.length} totales`);
    });

    // FASE 1b + FASE 2 combinadas: probamos varias combinaciones de asignaturas
    // hasta encontrar una que además admita turno estricto en Fase 2.
    const combinacionesCandidatas = obtenerCombinacionesMultiples(grafo, prerequisitosOmitidos ? 1 : 0, 15);

    let combinacionElegida = null;
    let solucionesFinal = [];

    for (const candidata of combinacionesCandidatas) {
        const { soluciones: solucionesCandidata, turnoOmitido: turnoOmitidoCandidata } =
            generarCombinacionesDeGrupos(grafo, candidata, preferencias.turno || []);

        if (solucionesCandidata.length > 0 && !turnoOmitidoCandidata) {
            combinacionElegida = candidata;
            solucionesFinal = solucionesCandidata;
            turnoOmitido = false;
            break;
        }

        if (!combinacionElegida && solucionesCandidata.length > 0) {
            combinacionElegida = candidata;
            solucionesFinal = solucionesCandidata;
            turnoOmitido = turnoOmitidoCandidata;
        }
    }

    // Último recurso: si obtenerCombinacionesMultiples no devolvió nada usable,
    // usamos la combinacionFija original de la Fase 1.
    if (!combinacionElegida) {
        combinacionElegida = combinacionFija;
        const resultado = generarCombinacionesDeGrupos(grafo, combinacionFija, preferencias.turno || []);
        solucionesFinal = resultado.soluciones;
        turnoOmitido = resultado.turnoOmitido;
    }

    combinacionFija = combinacionElegida;
    soluciones = solucionesFinal;

    if (soluciones.length === 0) {
      return res.status(404).json({
        message: "No se ha podido generar ninguna combinación de grupos para las asignaturas seleccionadas."
      });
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

        console.log("HORARIO COMPLETO [0]:", JSON.stringify(horariosCompletos[0], null, 2));


  } catch (error) {
    console.error("Error al crear las configuraciones de asignaturas", error);
    res.status(500).json({ message: 'Error al crear las configuraciones de asignaturas' });
  }
};






















const construirGrafos = (asignaturas, asignaturasCursadas, asignaturasExcluidas, asignaturasDeseadas, preferencias, itinerarios, cursoRestringido) => {
    const grafo = {};

    for(const asig of asignaturas){
        if(asignaturasCursadas.includes(asig._id)) continue;
        if(asignaturasExcluidas.includes(asig._id)) continue;        
        if(preferencias.cuatrimestre.length > 0 && !preferencias.cuatrimestre.includes(asig.cuatrimestre)) continue;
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
            prerequisitos: asig.prerequisitos.map(p => String(p)),        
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

