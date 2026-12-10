import {get} from '../lib/api';
// Consulta las especialidades de los empleados.
export const getEspecialidades=()=>get('/especialidades');
