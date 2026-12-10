import { get, post, put, patch } from '../lib/api';
// Consulta la lista completa de empleados.
export const getEmpleados=()=>get('/empleados');
// Consulta empleados activos y filtra por servicio si se indica uno.
export const getEmpleadosActivos=(servicioId)=>get(`/empleados/activos${servicioId ? `?servicioId=${encodeURIComponent(servicioId)}`:''}`);
// Busca un empleado por su identificador.
export const getEmpleadoPorId=id=>get(`/empleados/${id}`);
// Envía los datos de un empleado nuevo.
export const crearEmpleado=datos=>post('/empleados',datos);
// Guarda los cambios de un empleado.
export const actualizarEmpleado=(id,datos)=>put(`/empleados/${id}`,datos);
// Envía el cambio para activar o desactivar un empleado.
export const estadoEmpleado=(id,activo)=>patch(`/empleados/${id}/estado`,{activo});
