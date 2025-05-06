import { createContext, useContext, useState } from "react";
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
          //setUser(res.data);
          //setIsAuthenticated(true);
      } catch (error) {
        setErrors(error.response.data);
      }
    };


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