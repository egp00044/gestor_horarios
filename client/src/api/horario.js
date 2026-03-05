import axios from './axios';


//Siempre envía las cookies del dominio del backend en las peticiones
//sin esto las cookies no se incluirián en las peticiones y el backend no podría leerlas
axios.defaults.withCredentials = true;

export const horarioListRequest = () => 
  axios.get(`/horarios`, { withCredentials: true });

export const crearHorarioRequest = async (datos) => {
  return axios.post(`/crearHorario`, datos, { withCredentials: true });
};
