import axios from 'axios';

const API = 'http://localhost:3000/api';

export const horarioListRequest = horario =>  axios.post(`${API}/horarios`, horario);
