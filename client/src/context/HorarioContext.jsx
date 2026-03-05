import { createContext, useState, useEffect, useContext } from "react";
import { crearHorarioRequest, horarioListRequest } from "../api/horario";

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

  const crearHorario = async (nuevoHorario, isAuthenticated, navigate) => {
    try {
      const response = await crearHorarioRequest(nuevoHorario);
      const horarioCreado = response.data;

      if (!isAuthenticated) {
        // 1. Guardamos en el "disco duro" del navegador
       localStorage.setItem('horarioInvitado', JSON.stringify(horarioCreado));
      
        // 2. IMPORTANTE: Actualiza el estado de horarios en tu Contexto
        // Suponiendo que tienes un [horarios, setHorarios] = useState([])
        setHorarios([horarioCreado]); 
      
        alert("Horario de invitado guardado en este navegador.");      
    }


      alert("Horario creado correctamente.");
      navigate('/horarios');
    } catch (error) {
      console.error(error);
      alert("Hubo un error al crear el horario.");
    }
  };

  useEffect(() => {
    cargarHorarios();
  }, []);

  return (
    <HorarioContext.Provider value={{ horarios, cargarHorarios, crearHorario  }}>
      {children}
    </HorarioContext.Provider>
  );
};