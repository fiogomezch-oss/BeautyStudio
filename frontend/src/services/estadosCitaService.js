import {get} from '../lib/api';
// Consulta los estados de cita disponibles.
export const getEstados=()=>get('/estados-cita');
