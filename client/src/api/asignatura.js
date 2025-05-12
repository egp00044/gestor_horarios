import axios from 'axios';

const API = 'http://localhost:3000/api';

export const asignaturaListRequest = () => axios.get(`${API}/asignaturas`);
