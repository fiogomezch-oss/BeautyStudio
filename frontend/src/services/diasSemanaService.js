import {get} from '../lib/api';
// Consulta los días de la semana que usa el API.
export const getDiasSemana=()=>get('/dias-semana');
