import { createContext} from "react";
import { asignaturaListRequest } from "../api/asignatura";

// Creamos el contexto
export const AsignaturaContext = createContext();


// Proveedor del contexto
export const AsignaturaProvider = ({ children }) => {
    const [asignatura, setAsignatura] = useState(null); 

    const reciboAsignaturas = async (asignatura) => {
      try {
          const res = await aisgnaturaListRequest(asignatura);
          setAsignatura(res.data);
      } catch (error) {
          setErrors(error.response.data);
      }
    };


  return (
    <AsignaturaContext.Provider
      value={{
        signup, 
      }}
    >
      {children} 
    </AsignaturaContext.Provider>
  );
};