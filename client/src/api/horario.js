import axios from 'axios';

const API = 'http://localhost:3000/api';

export const horarioListRequest = () => axios.get(`${API}/horarios`);
