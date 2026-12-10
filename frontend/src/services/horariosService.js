import {get} from '../lib/api';
// Consulta los horarios de atención.
export const getHorarios=()=>get('/horarios-atencion');
// Busca un horario por su identificador.
export const getHorarioPorId=id=>get(`/horarios-atencion/${id}`);
