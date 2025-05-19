import axios from 'axios';

const API = 'http://localhost:3000/api';

export const horarioListRequest = () => axios.get(`${API}/horarios`);

export const crearHorarioRequest = async (datos) => {
  const token = localStorage.getItem('token'); 

  const config = token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};

  return axios.post(`${API}/crearHorario`, datos, config);
};