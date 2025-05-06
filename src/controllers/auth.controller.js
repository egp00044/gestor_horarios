
import User from '../models/user.models.js';
import bcrypt from 'bcryptjs';
import {createAccessToken} from '../libs/jwt.js';

export const register = async (req, res) => {
    const {email, password, username} = req.body

    try{

        const userFound = await User.findOne({email});
        if(userFound){
            return res.status(400).json({message: ["El correo ya está en uso"]});
        }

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
        res.cookie('token', token);
        res.json({
            id : userSaved._id,
            username : userSaved.username,
            email : userSaved.email,
            createdAt: userSaved.createdAt,
            updateAt: userSaved.updatedAt,
        })

    }catch(error){
        res.status(500).json({message: error.message});
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const userFound = await User.findOne({ email });
        if (!userFound)
            return res.status(400).json({ message: "User not found" }); // ✅

        const isMatch = await bcrypt.compare(password, userFound.password);
        if (!isMatch)
            return res.status(400).json({ message: "Incorrect password" }); // ✅

        const token = await createAccessToken({ id: userFound._id });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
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


export const logout = (req, res) => {
    res.cookie('token', "", {
        expires: new Date(0)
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