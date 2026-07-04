import mongoose from 'mongoose'

// Indico a mongoodb que es lo que voy a guardar
const horarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        trim: true, // elimina los espacios en blanco al comienzo y final de la cadena
        default: 'nuevo horario',
    },
    asignaturas: [ 
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Asignatura',
          required: true,
        }
    ],
    itinerarios: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Itinerario',
        }
    ],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    }
}, {
    timestamps: true
})

// me permite interactuar con el objeto 
export default mongoose.model('Horario', horarioSchema)