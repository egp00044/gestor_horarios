import { createContext, useState, useEffect, useContext } from "react";
import { horarioListRequest } from "../api/horario";

// Creamos el contexto
export const HorarioContext = createContext();

// Hook personalizado para usar el contexto
export const useHorario  = () => {
  const context = useContext(HorarioContext);
  if (!context) {
    throw new Error("useHorario  must be used within an AuthProvider");
  }
  return context;
};
 
// Proveedor del contexto
export const HorarioProvider = ({ children }) => {
    const [horarios, setHorarios] = useState(null); 

    const cargarHorarios = async () => {
      try {
        const res = await horarioListRequest();
        setHorarios(res.data);
      } catch (error) {
        console.error("Error al cargar horarios:", error);
      }
    };

    useEffect(() => {
      cargarHorarios();
    }, []);

  return (
    <HorarioContext.Provider value={{ horarios, cargarHorarios }}>
      {children}
    </HorarioContext.Provider>
  );
};