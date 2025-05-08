import axios from 'axios';

const API = 'http://localhost:3000/api';

export const aisgnaturaListRequest = asignatura =>  axios.post(`${API}/asignaturas`, asignatura);
