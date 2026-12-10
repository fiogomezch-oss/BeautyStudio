import {get} from '../lib/api';
// Consulta las restricciones de horario.
export const getRestricciones=()=>get('/restricciones-horario');
// Busca una restricción por su identificador.
export const getRestriccionPorId=id=>get(`/restricciones-horario/${id}`);
