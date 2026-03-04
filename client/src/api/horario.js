import axios from 'axios';

const API = 'http://localhost:3000/api';

//Siempre envía las cookies del dominio del backend en las peticiones
//sin esto las cookies no se incluirián en las peticiones y el backend no podría leerlas
axios.defaults.withCredentials = true;

export const horarioListRequest = () => 
  axios.get(`${API}/horarios`, { withCredentials: true });

export const crearHorarioRequest = async (datos) => {
  return axios.post(`${API}/crearHorario`, datos, { withCredentials: true });
};
