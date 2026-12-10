import { get, post, put, patch } from '../lib/api';
// Consulta la lista completa de adicionales.
export const getAdicionales=()=>get('/servicios-adicionales');
// Consulta solo los adicionales activos.
export const getAdicionalesActivos=()=>get('/servicios-adicionales/activos');
// Busca un adicional por su identificador.
export const getAdicionalPorId=id=>get(`/servicios-adicionales/${id}`);
// Envía los datos de un adicional nuevo.
export const crearAdicional=datos=>post('/servicios-adicionales',datos);
// Guarda los cambios de un adicional.
export const actualizarAdicional=(id,datos)=>put(`/servicios-adicionales/${id}`,datos);
// Envía el cambio para activar o desactivar un adicional.
export const estadoAdicional=(id,activo)=>patch(`/servicios-adicionales/${id}/estado`,{activo});
