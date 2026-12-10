import {get,post,put,patch} from '../lib/api';
// Consulta la lista de citas.
export const getCitas=()=>get('/citas');
// Busca una cita por su identificador.
export const getCitaPorId=id=>get(`/citas/${id}`);
// Consulta las citas de un cliente.
export const getCitasCliente=id=>get(`/citas/cliente/${id}`);
// Consulta las citas de un empleado.
export const getCitasEmpleado=id=>get(`/citas/empleado/${id}`);
// Pide los usuarios con rol de cliente.
export const getClientesCita=()=>get('/usuarios?rol=Cliente');
// Pide los usuarios con rol de empleado.
export const getUsuariosEmpleado=()=>get('/usuarios?rol=Empleado');
// Consulta los estados que puede tener una cita.
export const getEstadosCita=()=>get('/estados-cita');
// Consulta el perfil del usuario conectado.
export const getPerfilCitas=()=>get('/usuarios/perfil');
// Pide la agenda de un empleado para una fecha.
export const getAgendaEmpleado=(id,fecha)=>get(`/citas/agenda-empleado/${id}?fecha=${encodeURIComponent(fecha)}`);
// Pide la agenda del establecimiento para una fecha.
export const getAgendaDiaria=fecha=>get(`/citas/agenda-diaria?fecha=${encodeURIComponent(fecha)}`);
// Envía los datos de la cita para que el API revise la disponibilidad.
export const consultarDisponibilidad=datos=>post('/citas/disponibilidad',datos);
// Envía los datos para crear una cita.
export const crearCita=datos=>post('/citas',datos);
// Guarda los cambios de una cita existente.
export const actualizarCita=(id,datos)=>put(`/citas/${id}`,datos);
// Envía el cambio de estado de una cita.
export const cambiarEstadoCita=(id,estadoCitaId)=>patch(`/citas/${id}/estado`,{estadoCitaId});
// Solicita cancelar la cita y envía el motivo.
export const cancelarCita=(id,motivoCancelacion)=>patch(`/citas/${id}/cancelar`,{motivoCancelacion});
