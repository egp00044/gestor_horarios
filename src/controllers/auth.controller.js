
import User from '../models/user.models.js';
import jwt from "jsonwebtoken";
import bcrypt from 'bcryptjs';
import { TOKEN_SECRET } from "../config.js";
import {createAccessToken} from '../libs/jwt.js';

export const register = async (req, res) => {
    try{

        const {email, password, username} = req.body

        const userFoundByEmail = await User.findOne({email});
        if (userFoundByEmail)
            return res.status(400).json({
            message: ["El correo ya está en uso"],
        });


        const userFoundByUsername = await User.findOne({username});
        if(userFoundByUsername)
            return res.status(400).json({
            message: ["El usuario ya está en uso"],
        });


        if (password.length < 6) 
             return res.status(400).json({
            message: ["La contraseña debe tener al menos 6 caracteres"],
        });

        // encriptamos el hash
        const passwordHash = await bcrypt.hash(password, 10)

        // creo un nuevo usuario
        const newUser = new User({
            username, 
            email, 
            password : passwordHash,
        });

        // guardo el nuevo usuario 
        const userSaved = await newUser.save();

        // creo el token
        const token = await createAccessToken({id: userSaved._id});

        // envio la repuesta
        res.cookie('token', token, {
            // Solo accesible por el servidor (Seguridad contra XSS)
            httpOnly: true, 
            
            // Solo se envía por HTTPS (True en producción, False en desarrollo)
            secure: process.env.NODE_ENV === "production", 
            
            // Lax es ideal para desarrollo en localhost
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            
            // Opcional: añade un tiempo de vida (ej. 1 día)
            maxAge: 24 * 60 * 60 * 1000
        });
        
        res.json({
            id : userSaved._id,
            username : userSaved.username,
            email : userSaved.email,
            createdAt: userSaved.createdAt,
            updateAt: userSaved.updatedAt,
        });

    }catch(error){
        res.status(500).json({message: error.message});
    }
};

export const login = async (req, res) => {

    try {
        const { username, password } = req.body;
        const userFound = await User.findOne({ username });

        if (!userFound){
            return res.status(400).json(["Usuario incorrecto"]);
        }

        const isMatch = await bcrypt.compare(password, userFound.password);
        if (!isMatch){
            return res.status(400).json(["Contraseña incorrecta"]);
        }

        const token = await createAccessToken({ id: userFound._id,  username: userFound.username, });

        res.cookie('token', token, {
            // Solo accesible por el servidor (Seguridad contra XSS)
            httpOnly: true, 
            
            // Solo se envía por HTTPS (True en producción, False en desarrollo)
            secure: process.env.NODE_ENV === "production", 
            
            // Lax es ideal para desarrollo en localhost
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            
            // Opcional: añade un tiempo de vida (ej. 1 día)
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({
            id: userFound._id,
            username: userFound.username,
            email: userFound.email,
            createdAt: userFound.createdAt,
            updatedAt: userFound.updatedAt,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export const verifyToken = async (req, res) => {
    const { token } = req.cookies;
    if (!token) return res.status(401).json({ message: "No autorizado" });

    jwt.verify(token, TOKEN_SECRET, async (error, user) => {
        if (!token) return res.status(401).json({ message: "No autorizado" });

        const userFound = await User.findById(user.id);
        
        // Si el usuario fue eliminado, userFound será null
        if (!userFound) {
            return res.status(401).json({ message: "El usuario ya no existe" });
        }

        // Si existe, devolvemos los datos reales de la BD
        return res.json({
            id: userFound._id,
            username: userFound.username,
            email: userFound.email,
        });
    });
};


export const logout = (req, res) => {
    res.cookie('token', "", {
        // Solo accesible por el servidor (Seguridad contra XSS)
        httpOnly: true, 
        
        // Solo se envía por HTTPS (True en producción, False en desarrollo)
        secure: process.env.NODE_ENV === "production", 
        
        // Lax es ideal para desarrollo en localhost
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        
        // CAMBIO CLAVE: Fecha en el pasado para que el navegador la borre YA
        expires: new Date(0), 
        
        // Eliminamos maxAge porque queremos que muera, no que dure un día
    });
    return res.sendStatus(200);
};

export const profile = async (req, res) => {
    try {
        const userFound = await User.findById(req.user.id);

        if (!userFound) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json({
            id: userFound._id,
            email: userFound.email,
            username: userFound.username,
            createdAt: userFound.createdAt,
            updatedAt: userFound.updatedAt,
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};