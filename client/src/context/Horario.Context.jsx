import { createContext} from "react";
import { horarioListRequest } from "../api/horario";

// Creamos el contexto
export const HorarioContext = createContext();


// Proveedor del contexto
export const HorarioProvider = ({ children }) => {
    const [horario, setHorario] = useState(null); 

    const reciboHoorarios = async (horario) => {
      try {
          const res = await aisgnaturaListRequest(horario);
          setHorario(res.data);
      } catch (error) {
          setErrors(error.response.data);
      }
    };


  return (
    <HorarioContext.Provider
      value={{
        signup, 
      }}
    >
      {children} 
    </HorarioContext.Provider>
  );
};