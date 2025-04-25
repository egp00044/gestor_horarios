import mongoose from 'mongoose'

// Indico a mongoodb que es lo que voy a guardar
const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
})

// me permite interactuar con el objeto 
export default mongoose.model('Task', taskSchema)