import mongoose from 'mongoose'

// Indico a mongoodb que es lo que voy a guardar
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim : true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },    
    role: {
        type: String,
        enum: ['user', 'admin', 'invitado'],
        default: 'user',
    }
}, {
    timestamps: true
})

// me permite interactuar con el objeto 
export default mongoose.model('User', userSchema)