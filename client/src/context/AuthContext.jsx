import { createContext, useContext, useState, useEffect} from "react";
import { registerRequest, loginRequest, logoutRequest} from "../api/auth";
import Cookies from 'js-cookie';

// Creamos el contexto
export const AuthContext = createContext();

// Hook personalizado para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};

// Proveedor del contexto
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); 
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(true);


  useEffect(() => {
    async function checkLogin() {

      try {
        // Llamamos al backend para que valide la cookie que el navegador envía sola
        setLoading(true);
        const res = await verifyTokenRequest();
        
        if (res.data) {
          setIsAuthenticated(true);
          setUser(res.data);
        }else {
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        setIsAuthenticated(false);
        setUser(null);
      }finally{
        setLoading(false);
      }
    }
    checkLogin();
  }, []);





  const signup = async (user) => {
    try {
        const res = await registerRequest(user);
        setUser(res.data);
        setIsAuthenticated(true);
        //Cookies.set("token", res.data.token, { expires: 7 });
    } catch (error) {
        setErrors(error.response.data || ["Error al registrsarse"] );
    }
  };



  const signin = async (user) => {
    try {
        const res = await loginRequest(user);
        setUser(res.data);
        setIsAuthenticated(true);
        //Cookies.set("token", res.data.token, { expires: 7 });
    } catch (error) {
      setErrors(error.response.data || ["Error al iniciar sesión"]  );
    }
  };




  const logout = async (user) => {
    try {
        const res = await logoutRequest(user); //limpiamos la cookie del servidor 
        Cookies.remove("token"); // borrado de la cookie manual por si acaso <- not sure
        setIsAuthenticated(false); // el usuario ya no está autentificado
        setUser(null); // borramos los datos del usuario de la memoria 
    } catch (error) {
      setErrors("Error al cerrar sesión", error);
    }
  };




  // Manejo de errores (5 segundos)
  useEffect(() => { 
    if(errors.length > 0){ // si el contenedor no está vacío, ha habido un error
      const timer = setTimeout(() => setErrors([]) , 5000); // limpia el contenido de errors pasados 5 segundos 
      return () => clearTimeout(timer);
    }
  }, [errors]) //solo si errors existe 


  return (
    <AuthContext.Provider
      value={{
        signup, 
        signin, 
        logout,
        user,
        isAuthenticated,
        errors,  
        loading,
      }}
    >
      {children} 
    </AuthContext.Provider>
  );
};