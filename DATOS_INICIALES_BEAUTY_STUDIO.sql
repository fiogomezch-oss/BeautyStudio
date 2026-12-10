-- BEAUTY STUDIO · DATOS INICIALES COMPLEMENTARIOS (MySQL)
-- Copia de los datos del entorno de demostración al 2026-12-05.
-- Ejecutar después del seeder original de la profesora, en una base de entrega.
-- El seeder aporta roles, estados, días, tipos de restricción, General y Administrador.
-- Los IDs se resuelven por nombre, correo o código. El script no elimina registros.
-- Conservar las 13 imágenes en api/assets/uploads con los mismos nombres.
SET NAMES utf8mb4;
START TRANSACTION;

-- Especialidades del estudio.
INSERT INTO especialidades (nombre, descripcion, activo) VALUES
  ('Uñas', 'Manicura, pedicura y diseño de uñas.', 1),
  ('Pestañas', 'Extensiones y tratamiento de pestañas.', 1),
  ('Cejas', 'Diseño, definición y tratamientos de cejas.', 1)
ON DUPLICATE KEY UPDATE descripcion=VALUES(descripcion), activo=VALUES(activo);

-- Cuentas de demostración. Las nuevas usan Demo2026!; las existentes conservan su contraseña.
SET @hash_demo = '$2b$10$YPxOSoRHa/fIQswn/deiZeHlSMHIjXnkoEUnIAYK4rgGHxqvrp9EC';
INSERT IGNORE INTO usuarios
  (nombre, primerApellido, segundoApellido, correo, telefono, passwordHash, activo, rolId, creadoEn, actualizadoEn)
VALUES
  ('María', 'López', 'Mora', 'maria@example.com', '8888-8888', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Cliente'), '2026-11-26 03:08:14.944', '2026-11-26 03:08:14.944'),
  ('Andrea', 'Rodríguez', 'Vargas', 'andrea.empleada@beautystudio.com', '88887777', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Empleado'), '2026-11-26 05:03:44.507', '2026-11-26 05:06:09.147'),
  ('Daniela', 'Mora', 'Vega', 'daniela.mora@beautystudio.test', '88880001', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Empleado'), '2026-11-29 00:47:41.438', '2026-11-29 00:47:41.438'),
  ('Valentina', 'Rojas', 'Soto', 'valentina.rojas@beautystudio.test', '88880002', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Empleado'), '2026-11-29 00:47:41.453', '2026-11-29 00:47:41.453'),
  ('Camila', 'Solís', 'Castro', 'camila.solis@beautystudio.test', '88880003', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Empleado'), '2026-11-29 00:47:41.467', '2026-11-29 00:47:41.467'),
  ('Mariana', 'Soto', 'Flores', 'mariana.soto@beautystudio.test', '88880004', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Cliente'), '2026-11-29 00:47:41.480', '2026-11-29 00:47:41.480'),
  ('Josefina', 'Marín', 'Rojas', 'josefina.marin@beautystudio.test', '88880005', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Cliente'), '2026-11-29 00:47:41.493', '2026-11-29 00:47:41.493'),
  ('Lucía', 'Vega', 'Rojas', 'lucia.vega@beautystudio.test', '88880006', @hash_demo, 1, (SELECT id FROM roles WHERE nombre='Empleado'), '2026-12-05 00:24:12.183', '2026-12-05 00:24:12.183');

-- Catálogo con especialidades corregidas y los nombres de archivo que usa el API.
INSERT INTO servicios
  (nombre, descripcion, precioBase, duracionMinutos, imagen, activo, especialidadId, creadoEn, actualizadoEn)
VALUES
  ('Manicura tradicional', 'Limpieza, limado y esmaltado tradicional de uñas.', 8000, 45, 'cita-1796445356335.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Uñas'), '2026-11-26 04:09:15.649', '2026-12-05 07:06:29.032'),
  ('Uñas acrílicas', 'Aplicación de uñas acrílicas con diseño personalizado.', 20000, 120, 'cita-1796446504713.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Uñas'), '2026-11-26 04:11:13.365', '2026-12-05 07:06:29.326'),
  ('Esmaltado semipermanente', 'Aplicación de esmalte semipermanente para mayor duración.', 12000, 30, 'cita-1796444311862.png', 1, (SELECT id FROM especialidades WHERE nombre='Uñas'), '2026-11-26 04:11:39.190', '2026-12-05 07:18:29.050'),
  ('Extensiones de pestañas', 'Aplicación de extensiones para realzar la mirada.', 30000, 120, 'cita-1796444431749.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Pestañas'), '2026-11-26 04:12:07.606', '2026-12-05 07:06:29.848'),
  ('Diseño de cejas', 'Diseño y definición de cejas según el rostro.', 8000, 30, 'cita-1796444134629.png', 1, (SELECT id FROM especialidades WHERE nombre='Cejas'), '2026-11-26 04:12:21.755', '2026-12-05 07:06:30.193'),
  ('Pedicura spa', 'Tratamiento completo de pies, exfoliación e hidratación.', 16000, 75, 'cita-1796445424446.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Uñas'), '2026-11-29 00:47:41.326', '2026-12-05 04:37:04.464'),
  ('Lifting de pestañas', 'Curvatura y levantamiento natural de pestañas.', 18000, 60, 'cita-1796445298270.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Pestañas'), '2026-11-29 00:47:41.342', '2026-12-05 04:34:58.305'),
  ('Laminado de pestañas', 'Elevación, curvatura e hidratación de las pestañas naturales mediante un tratamiento nutritivo con queratina.', 17000, 60, 'cita-1796444724715.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Pestañas'), '2026-11-29 00:47:41.356', '2026-12-05 04:27:21.094'),
  ('Tinte de pestañas', 'Color y definición de pestañas naturales.', 10000, 30, 'cita-1796446275603.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Pestañas'), '2026-11-29 00:47:41.370', '2026-12-05 04:51:15.634'),
  ('Laminado de cejas', 'Tratamiento para peinar y fijar las cejas.', 15000, 50, 'cita-1796444550168.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Cejas'), '2026-11-29 00:47:41.383', '2026-12-05 04:22:30.200'),
  ('Perfilado de cejas', 'Perfilado de cejas con técnicas de precisión.', 9000, 35, 'cita-1796445582155.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Cejas'), '2026-11-29 00:47:41.396', '2026-12-05 04:39:42.170'),
  ('Tinte de cejas', 'Aplicación de tinte especial para cejas.', 11000, 45, 'cita-1796445652975.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Cejas'), '2026-11-29 00:47:41.410', '2026-12-05 04:40:52.994'),
  ('Manicura Francesa', 'Limado, cuidado de cutículas y esmaltado con puntas blancas.', 8500, 45, 'cita-1796455084779.jpg', 1, (SELECT id FROM especialidades WHERE nombre='Uñas'), '2026-12-05 07:18:04.833', '2026-12-05 07:18:04.833')
ON DUPLICATE KEY UPDATE descripcion=VALUES(descripcion), precioBase=VALUES(precioBase), duracionMinutos=VALUES(duracionMinutos), imagen=VALUES(imagen), activo=VALUES(activo), especialidadId=VALUES(especialidadId), actualizadoEn=VALUES(actualizadoEn);

-- Servicios adicionales.
INSERT INTO servicios_adicionales
  (nombre, descripcion, precio, activo, creadoEn, actualizadoEn)
VALUES
  ('Decoración de uñas', 'Decoración personalizada de uñas con detalles y diseños especiales.', 3000, 1, '2026-11-26 04:27:56.342', '2026-12-05 04:55:24.143'),
  ('Retiro de esmalte', 'Retiro de esmalte anterior antes de realizar un nuevo tratamiento de uñas.', 3500, 1, '2026-11-29 05:02:03.022', '2026-11-29 05:04:13.842'),
  ('Hidratación de manos', 'Aplicación de tratamiento humectante.', 2000, 1, '2026-11-29 00:47:41.426', '2026-11-29 00:47:41.426'),
  ('Exfoliación de manos', 'Exfoliación suave para renovar la piel.', 3500, 1, '2026-11-29 00:47:41.426', '2026-11-29 00:47:41.426'),
  ('Diseño de uñas adicional', 'Diseño personalizado en uñas seleccionadas.', 4500, 1, '2026-11-29 00:47:41.426', '2026-11-29 00:47:41.426'),
  ('Mascarilla de pies', 'Mascarilla hidratante para el cuidado de pies.', 4000, 1, '2026-11-29 00:47:41.426', '2026-11-29 00:47:41.426'),
  ('Tratamiento de cutículas', 'Cuidado de cutículas con productos nutritivos.', 2500, 1, '2026-11-29 00:47:41.426', '2026-11-29 00:47:41.426'),
  ('Tratamiento fortalecedor', 'Aplicación de producto fortalecedor de uñas.', 3500, 1, '2026-11-29 00:47:41.426', '2026-11-29 00:47:41.426')
ON DUPLICATE KEY UPDATE descripcion=VALUES(descripcion), precio=VALUES(precio), activo=VALUES(activo), actualizadoEn=VALUES(actualizadoEn);

-- Empleadas y servicios asignados, incluida Lucía sin citas.
INSERT INTO empleados
  (usuarioId, especialidadId, codigoEmpleado, descripcion, activo, creadoEn, actualizadoEn)
VALUES
  ((SELECT id FROM usuarios WHERE correo='andrea.empleada@beautystudio.com'), (SELECT id FROM especialidades WHERE nombre='Cejas'), 'EMP-001', 'Especialista en manicura, uñas, pestañas y cuidado de cejas.', 1, '2026-11-26 05:08:19.480', '2026-12-05 07:06:47.456'),
  ((SELECT id FROM usuarios WHERE correo='daniela.mora@beautystudio.test'), (SELECT id FROM especialidades WHERE nombre='Uñas'), 'BS-DANIELA', 'Especialista en uñas y pedicura.', 1, '2026-11-29 00:47:41.533', '2026-11-29 00:47:41.533'),
  ((SELECT id FROM usuarios WHERE correo='valentina.rojas@beautystudio.test'), (SELECT id FROM especialidades WHERE nombre='Pestañas'), 'BS-VALENTINA', 'Especialista en pestañas y lifting.', 1, '2026-11-29 00:47:41.547', '2026-11-29 00:47:41.547'),
  ((SELECT id FROM usuarios WHERE correo='camila.solis@beautystudio.test'), (SELECT id FROM especialidades WHERE nombre='Cejas'), 'BS-CAMILA', 'Especialista en diseño y tratamiento de cejas.', 1, '2026-11-29 00:47:41.562', '2026-11-29 00:47:41.562'),
  ((SELECT id FROM usuarios WHERE correo='lucia.vega@beautystudio.test'), (SELECT id FROM especialidades WHERE nombre='Uñas'), 'BS-LUCIA', NULL, 1, '2026-12-05 07:07:11.450', '2026-12-05 07:07:11.450')
ON DUPLICATE KEY UPDATE especialidadId=VALUES(especialidadId), codigoEmpleado=VALUES(codigoEmpleado), descripcion=VALUES(descripcion), activo=VALUES(activo), actualizadoEn=VALUES(actualizadoEn);

INSERT IGNORE INTO `_EmpleadoServicios` (A, B)
SELECT e.id, s.id
FROM (
  SELECT 'EMP-001' AS codigoEmpleado, 'Diseño de cejas' AS servicio
  UNION ALL SELECT 'EMP-001', 'Laminado de cejas'
  UNION ALL SELECT 'EMP-001', 'Perfilado de cejas'
  UNION ALL SELECT 'EMP-001', 'Tinte de cejas'
  UNION ALL SELECT 'BS-DANIELA', 'Esmaltado semipermanente'
  UNION ALL SELECT 'BS-DANIELA', 'Manicura tradicional'
  UNION ALL SELECT 'BS-DANIELA', 'Pedicura spa'
  UNION ALL SELECT 'BS-DANIELA', 'Uñas acrílicas'
  UNION ALL SELECT 'BS-VALENTINA', 'Extensiones de pestañas'
  UNION ALL SELECT 'BS-VALENTINA', 'Laminado de pestañas'
  UNION ALL SELECT 'BS-VALENTINA', 'Lifting de pestañas'
  UNION ALL SELECT 'BS-VALENTINA', 'Tinte de pestañas'
  UNION ALL SELECT 'BS-CAMILA', 'Diseño de cejas'
  UNION ALL SELECT 'BS-CAMILA', 'Laminado de cejas'
  UNION ALL SELECT 'BS-CAMILA', 'Perfilado de cejas'
  UNION ALL SELECT 'BS-CAMILA', 'Tinte de cejas'
  UNION ALL SELECT 'BS-LUCIA', 'Esmaltado semipermanente'
  UNION ALL SELECT 'BS-LUCIA', 'Manicura tradicional'
  UNION ALL SELECT 'BS-LUCIA', 'Uñas acrílicas'
) d
JOIN empleados e ON e.codigoEmpleado=d.codigoEmpleado
JOIN servicios s ON s.nombre=d.servicio AND s.especialidadId=e.especialidadId;

-- Horario de atención. Domingo queda cerrado.
INSERT INTO horarios_atencion (diaSemanaId, horaInicio, horaFin, activo) VALUES
  ((SELECT id FROM dias_semana WHERE nombre='Lunes'), '09:00:00', '17:00:00', 1),
  ((SELECT id FROM dias_semana WHERE nombre='Martes'), '09:00:00', '17:00:00', 1),
  ((SELECT id FROM dias_semana WHERE nombre='Miércoles'), '09:00:00', '17:00:00', 1),
  ((SELECT id FROM dias_semana WHERE nombre='Jueves'), '09:00:00', '17:00:00', 1),
  ((SELECT id FROM dias_semana WHERE nombre='Viernes'), '09:00:00', '17:00:00', 1),
  ((SELECT id FROM dias_semana WHERE nombre='Sábado'), '09:00:00', '14:00:00', 1)
ON DUPLICATE KEY UPDATE activo=VALUES(activo);

-- Restricciones de horario con sus fechas originales.
INSERT INTO restricciones_horario
  (tipoRestriccionId, empleadoId, fecha, horaInicio, horaFin, todoElDia, motivo, activo, creadoEn, actualizadoEn)
SELECT t.id, e.id, d.fecha, d.horaInicio, d.horaFin, d.todoElDia, d.motivo, d.activo, d.creadoEn, d.actualizadoEn
FROM (
  SELECT 'General del establecimiento' AS tipo, NULL AS codigoEmpleado, '2026-12-03' AS fecha, NULL AS horaInicio, NULL AS horaFin, 1 AS todoElDia, 'Cierre general por mantenimiento del local' AS motivo, 1 AS activo, '2026-11-29 00:47:41.698' AS creadoEn, '2026-11-29 00:47:41.698' AS actualizadoEn
  UNION ALL SELECT 'General del establecimiento', NULL, '2026-12-05', '12:00:00', '14:00:00', 0, 'Cierre temporal por capacitación general', 1, '2026-11-29 00:47:41.715', '2026-11-29 00:47:41.715'
  UNION ALL SELECT 'Específica de empleado', 'BS-DANIELA', '2026-12-01', '09:00:00', '11:00:00', 0, 'Capacitación de técnicas de uñas', 1, '2026-11-29 00:47:41.732', '2026-11-29 00:47:41.732'
  UNION ALL SELECT 'Específica de empleado', 'BS-VALENTINA', '2026-12-02', '10:00:00', '12:00:00', 0, 'Curso de perfeccionamiento de pestañas', 1, '2026-11-29 00:47:41.748', '2026-11-29 00:47:41.748'
  UNION ALL SELECT 'Específica de empleado', 'BS-CAMILA', '2026-12-04', '09:00:00', '11:00:00', 0, 'Capacitación de diseño de cejas', 1, '2026-11-29 00:47:41.766', '2026-11-29 00:47:41.766'
  UNION ALL SELECT 'Parcial por horas', NULL, '2026-11-30', '12:00:00', '13:00:00', 0, 'Reunión general del equipo', 1, '2026-11-29 00:47:41.781', '2026-11-29 00:47:41.781'
  UNION ALL SELECT 'Parcial por horas', 'BS-DANIELA', '2026-12-02', '14:00:00', '15:00:00', 0, 'Sesión interna de equipo', 1, '2026-11-29 00:47:41.799', '2026-11-29 00:47:41.799'
  UNION ALL SELECT 'Día completo', 'BS-CAMILA', '2026-12-01', NULL, NULL, 1, 'Vacaciones programadas de Camila', 1, '2026-11-29 00:47:41.815', '2026-11-29 00:47:41.815'
) d
JOIN tipos_restriccion_horario t ON t.nombre=d.tipo
LEFT JOIN empleados e ON e.codigoEmpleado=d.codigoEmpleado
LEFT JOIN restricciones_horario r
  ON r.tipoRestriccionId=t.id AND r.empleadoId <=> e.id AND r.fecha=d.fecha AND r.motivo=d.motivo
WHERE (d.codigoEmpleado IS NULL OR e.id IS NOT NULL) AND r.id IS NULL;

-- 17 citas con sus estados, horarios, costos y observaciones originales.
INSERT INTO citas
  (clienteId, empleadoId, servicioId, estadoCitaId, creadoPorUsuarioId, fecha, horaInicio, horaFin,
   duracionMinutos, precioServicio, costoAdicionales, costoTotal, observaciones, motivoCancelacion, creadoEn, actualizadoEn)
SELECT u.id, e.id, s.id, est.id, autor.id, d.fecha, d.horaInicio, d.horaFin,
  d.duracionMinutos, d.precioServicio, d.costoAdicionales, d.costoTotal, d.observaciones, d.motivoCancelacion, d.creadoEn, d.actualizadoEn
FROM (
  SELECT 'josefina.marin@beautystudio.test' AS correoCliente, 'BS-CAMILA' AS codigoEmpleado, 'Tinte de cejas' AS servicio, '2026-11-27' AS fecha, '10:00:00' AS horaInicio, 'Cancelada' AS estado, 'admin@citas.com' AS correoCreador, '10:45:00' AS horaFin, 45 AS duracionMinutos, 11000 AS precioServicio, 0 AS costoAdicionales, 11000 AS costoTotal, 'Cita cancelada de ejemplo.' AS observaciones, 'Cancelación de prueba' AS motivoCancelacion, '2026-11-29 00:47:41.855' AS creadoEn, '2026-11-29 00:47:41.855' AS actualizadoEn
  UNION ALL SELECT 'josefina.marin@beautystudio.test', 'BS-CAMILA', 'Perfilado de cejas', '2026-11-26', '12:00:00', 'Finalizada', 'admin@citas.com', '12:35:00', 35, 9000, 0, 9000, 'Servicio finalizado de prueba.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-CAMILA', 'Laminado de cejas', '2026-12-08', '10:00:00', 'Confirmada', 'admin@citas.com', '10:50:00', 50, 15000, 0, 15000, 'Laminado de cejas confirmado.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-CAMILA', 'Diseño de cejas', '2026-12-07', '10:00:00', 'Pendiente', 'admin@citas.com', '10:30:00', 30, 8000, 0, 8000, 'Diseño de cejas pendiente.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-DANIELA', 'Manicura tradicional', '2026-11-27', '09:00:00', 'Cancelada', 'admin@citas.com', '09:45:00', 45, 8000, 0, 8000, 'Cita cancelada de ejemplo.', 'Cancelación de prueba', '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'josefina.marin@beautystudio.test', 'BS-DANIELA', 'Esmaltado semipermanente', '2026-11-26', '10:00:00', 'Finalizada', 'admin@citas.com', '11:00:00', 60, 12000, 0, 12000, 'Servicio finalizado de prueba.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-DANIELA', 'Uñas acrílicas', '2026-12-09', '09:00:00', 'Confirmada', 'admin@citas.com', '11:00:00', 120, 20000, 0, 20000, 'Uñas acrílicas confirmadas.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'josefina.marin@beautystudio.test', 'BS-DANIELA', 'Pedicura spa', '2026-12-08', '11:00:00', 'Confirmada', 'admin@citas.com', '12:15:00', 75, 16000, 0, 16000, 'Pedicura pendiente de confirmación.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 07:33:50.853'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-DANIELA', 'Manicura tradicional', '2026-12-07', '09:00:00', 'Cancelada', 'admin@citas.com', '09:45:00', 45, 8000, 3000, 11000, 'Manicura pendiente de la clienta.', 'ninguna', '2026-11-29 00:47:41.855', '2026-11-29 23:06:56.259'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-VALENTINA', 'Laminado de pestañas', '2026-11-26', '11:00:00', 'Finalizada', 'admin@citas.com', '12:00:00', 60, 17000, 0, 17000, 'Servicio finalizado de prueba.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-VALENTINA', 'Tinte de pestañas', '2026-12-09', '13:00:00', 'Confirmada', 'admin@citas.com', '13:30:00', 30, 10000, 0, 10000, 'Tinte de pestañas confirmado.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'josefina.marin@beautystudio.test', 'BS-VALENTINA', 'Extensiones de pestañas', '2026-12-08', '09:00:00', 'Confirmada', 'admin@citas.com', '11:00:00', 120, 30000, 0, 30000, 'Extensiones confirmadas.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'josefina.marin@beautystudio.test', 'BS-VALENTINA', 'Lifting de pestañas', '2026-12-07', '09:00:00', 'Pendiente', 'admin@citas.com', '10:00:00', 60, 18000, 0, 18000, 'Lifting pendiente de la clienta.', NULL, '2026-11-29 00:47:41.855', '2026-11-29 00:47:41.855'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-DANIELA', 'Manicura tradicional', '2026-12-14', '10:00:00', 'Cancelada', 'admin@citas.com', '10:45:00', 45, 8000, 3500, 11500, 'Cita de prueba', 'prueba', '2026-11-29 07:03:06.702', '2026-11-29 07:32:34.066'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-DANIELA', 'Pedicura spa', '2026-11-30', '09:00:00', 'Pendiente', 'daniela.mora@beautystudio.test', '10:15:00', 75, 16000, 3000, 19000, NULL, NULL, '2026-11-30 01:22:04.497', '2026-11-30 01:22:04.497'
  UNION ALL SELECT 'maria@example.com', 'EMP-001', 'Diseño de cejas', '2026-12-07', '09:00:00', 'Pendiente', 'admin@citas.com', '09:30:00', 30, 8000, 0, 8000, 'Cita programada sin servicios adicionales.', NULL, '2026-12-05 01:21:21.187', '2026-12-05 01:36:14.657'
  UNION ALL SELECT 'maria@example.com', 'BS-DANIELA', 'Esmaltado semipermanente', '2026-12-11', '10:00:00', 'Pendiente', 'admin@citas.com', '10:30:00', 30, 12000, 3000, 15000, NULL, NULL, '2026-12-05 07:22:16.474', '2026-12-05 07:22:16.474'
) d
JOIN usuarios u ON u.correo=d.correoCliente
JOIN empleados e ON e.codigoEmpleado=d.codigoEmpleado
JOIN servicios s ON s.nombre=d.servicio
JOIN estados_cita est ON est.nombre=d.estado
JOIN usuarios autor ON autor.correo=d.correoCreador
LEFT JOIN citas c
  ON c.clienteId=u.id AND c.empleadoId=e.id AND c.servicioId=s.id
  AND c.fecha=d.fecha AND c.horaInicio=CAST(d.horaInicio AS TIME)
WHERE c.id IS NULL;

-- Adicionales de las citas, localizadas sin usar IDs de la base original.
INSERT IGNORE INTO `_CitaAdicionales` (A, B)
SELECT c.id, a.id
FROM (
  SELECT 'mariana.soto@beautystudio.test' AS correoCliente, 'BS-DANIELA' AS codigoEmpleado, 'Manicura tradicional' AS servicio, '2026-12-07' AS fecha, '09:00:00' AS horaInicio, 'Decoración de uñas' AS adicional
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-DANIELA', 'Manicura tradicional', '2026-12-14', '10:00:00', 'Retiro de esmalte'
  UNION ALL SELECT 'mariana.soto@beautystudio.test', 'BS-DANIELA', 'Pedicura spa', '2026-11-30', '09:00:00', 'Decoración de uñas'
  UNION ALL SELECT 'maria@example.com', 'BS-DANIELA', 'Esmaltado semipermanente', '2026-12-11', '10:00:00', 'Decoración de uñas'
) d
JOIN usuarios u ON u.correo=d.correoCliente
JOIN empleados e ON e.codigoEmpleado=d.codigoEmpleado
JOIN servicios s ON s.nombre=d.servicio
JOIN citas c ON c.clienteId=u.id AND c.empleadoId=e.id AND c.servicioId=s.id
  AND c.fecha=d.fecha AND c.horaInicio=CAST(d.horaInicio AS TIME)
JOIN servicios_adicionales a ON a.nombre=d.adicional;

COMMIT;
