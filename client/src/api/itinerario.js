import axios from './axios';

export const itinerarioListRequest = () => axios.get(`/itinerarios`);
