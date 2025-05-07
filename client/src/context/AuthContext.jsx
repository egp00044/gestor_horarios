import { createContext, useContext, useState, useEffect} from "react";
import { registerRequest, loginRequest } from "../api/auth";

// Creamos el contexto
export const AuthContext = createContext();

// Hook personalizado para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Proveedor del contexto
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); 
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [errors, setErrors] = useState([]);

    const signup = async (user) => {
      try {
          const res = await registerRequest(user);
          setUser(res.data);
          setIsAuthenticated(true);
      } catch (error) {
          setErrors(error.response.data);
      }
    };

    const signin = async (user) => {
      try {
          const res = await loginRequest(user);
          setUser(res.data);
          setIsAuthenticated(true);
      } catch (error) {
        setErrors(error.response.data);
      }
    };

    // eliminamos los mensages de error pasados 5 segundos 
    const timer = useEffect(() => { 
      if(errors.length > 0){ // si el contenedor no está vacío, ha habido un error
        setTimeout(() => { // la función después de que pase el tiempo definido ejecuta el códugo de su interior 
          setErrors([]) //que limpia el contenido de errors
        }, 5000); // pasados 5 segundos 
        return () => clearTimeout(timer);
      }
    }, [errors]) //solo si errors existe 


  return (
    <AuthContext.Provider
      value={{
        signup, 
        signin, 
        user,
        isAuthenticated,
        errors,  
      }}
    >
      {children} 
    </AuthContext.Provider>
  );
};