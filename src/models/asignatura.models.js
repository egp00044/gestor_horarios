import mongoose from 'mongoose'

// Indico a mongoodb que es lo que voy a guardar
const asignaturaSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true, // elimina los espacios en blanco al comienzo y final de la cadena
        unique: true,
    },
    curso: {
        type: Number,
        required: true,
        enum: [1, 2, 3, 4], 
    },
    creditos: {
        type: Number,
        required: true,
        min: 1,
        max: 12,
    },
    dificultad: {
        type: String,
        required: true,
        trim: true,
        enum: ['baja', 'media', 'moderada', 'alta', 'critica'],
    },
    cuatrimestre: {
        type: String,
        required: true,
        trim: true,
        enum: ['primero', 'segundo', 'ambos'],
    }
}, {
    timestamps: true
})

// me permite interactuar con el objeto 
export default mongoose.model('Asignatura', asignaturaSchema)