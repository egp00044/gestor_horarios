import jwt from 'jsonwebtoken';
import { TOKEN_SECRET } from '../config.js';

export const authRequired = (req, res, next) => {
  try{
    const { token } = req.cookies;

    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    jwt.verify(token, TOKEN_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid token' });
        }
        req.user = user;
        next(); 
    });

  }catch (error){
    return res.status(500).json({ message: error.message });
  } 
};

export const verifyTokenOpcional = (req, res, next) => {

  try{
      
    const { token } = req.cookies;

    if (!token) {
      req.user = null; // no hay token, usuario invitado
      return next();
    }

    jwt.verify(token, TOKEN_SECRET, (err, user) => {
      if (err) {
        console.log("Token inválido:", err.message);
        req.user = null;
        return next(); // sigue como invitado
      }

      req.user = user; // ← aquí guardamos el usuario autenticado
      next();
    });

  }catch (error){
    return res.status(500).json({ message: error.message });
  } 
};

// cuando cree un usuario root: las asignaturas solo pueden ser editadas por él 
export const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Acceso denegado: solo administradores' });
  }
};
