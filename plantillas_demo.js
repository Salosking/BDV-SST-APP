// Plantillas de la plataforma web, solo para los datos de ejemplo
const semillaPlantillas = () => {
  const p = (id, nombre, categoria, normas, secciones) => ({ id: 'pla_' + id, nombre, categoria, normas, base: true, secciones: secciones.map(([t, items], i) => ({ id: 's' + i, titulo: t, items: items.map(([texto, ref, critico], j) => ({ id: `i${i}_${j}`, texto, ref: ref || '', critico: !!critico })) })) });
  return [
    p('594', 'Condiciones sanitarias y ambientales', 'Centro de trabajo', ['45001'], [
      ['Condiciones generales', [['Pisos y pasillos limpios, secos y libres de obstáculos', 'DS 594, arts. 5 a 11'], ['Paredes, cielos y ventanas en buen estado', 'DS 594, art. 6'], ['Agua potable disponible', 'DS 594, arts. 12 a 15', 1], ['Servicios higiénicos limpios y operativos', 'DS 594, arts. 21 a 26'], ['Residuos retirados y contenedores en buen estado', 'DS 594, arts. 16 a 20']]],
      ['Seguridad', [['Vías de evacuación señalizadas y despejadas', 'DS 594, art. 37', 1], ['Instalación eléctrica sin conductores expuestos', 'DS 594, art. 39', 1], ['Partes móviles y transmisiones protegidas', 'DS 594, art. 38', 1], ['Mapa de riesgos visible en el lugar', 'DS 44, art. 62']]],
      ['Bienestar', [['Comedor aislado del área de trabajo y limpio', 'DS 594, art. 28'], ['Casilleros suficientes y en buen estado', 'DS 594, art. 27'], ['Iluminación adecuada a la tarea', 'DS 594, art. 103']]]
    ]),
    p('lab', 'Laboratorio', 'Laboratorio', ['45001', '14001', '9001'], [
      ['Sustancias peligrosas', [['Envases rotulados e identificados', 'DS 57; DS 43', 1], ['Hojas de datos de seguridad disponibles en el área', 'NCh 2245', 1], ['Sustancias incompatibles almacenadas por separado', 'DS 43', 1], ['Cilindros de gases sujetos y con tapa', 'DS 594, art. 42', 1]]],
      ['Equipos de protección colectiva', [['Campana de extracción operativa y con control vigente', 'DS 594, arts. 32 a 35', 1], ['Ducha y lavaojos despejados y probados'], ['Kit de derrames completo']]],
      ['Residuos', [['Residuos peligrosos segregados y etiquetados', 'DS 148', 1], ['Cortopunzantes en contenedor rígido'], ['Almacenamiento temporal dentro del plazo autorizado', 'DS 148']]],
      ['Personas', [['Uso de cotona, lentes y guantes según la tarea', 'DS 594, art. 53'], ['Sin alimentos ni bebidas en el área', 'DS 594, art. 28']]]
    ]),
    p('veh', 'Camioneta de muestreo', 'Vehículos', ['45001', '50001'], [
      ['Documentos', [['Licencia de conducir vigente', 'Ley 18.290', 1], ['Permiso de circulación, revisión técnica y seguro obligatorio al día', 'Ley 18.290', 1]]],
      ['Estado del vehículo', [['Neumáticos y repuesto en buen estado', '', 1], ['Luces, frenos y bocina operativos', '', 1], ['Cinturones de seguridad en todos los asientos', '', 1], ['Extintor vigente y botiquín'], ['Kilometraje y rendimiento de combustible registrados', 'ISO 50001']]],
      ['Carga y terreno', [['Muestras, reactivos y equipos asegurados', '', 1], ['Conos, chaleco reflectante y linterna'], ['Bloqueador solar y protección UV disponibles', 'DS 594, art. 109 b']]]
    ]),
    p('ext', 'Extintores', 'Emergencias', ['45001'], [
      ['Por cada extintor', [['Ubicado en lugar de fácil acceso y sin obstáculos', 'DS 594, art. 47', 1], ['Señalizado y a una altura máxima de 1,30 m', 'DS 594, art. 47'], ['Mantención vigente', 'DS 594, art. 51', 1], ['Sello, pasador y manómetro en buen estado', '', 1], ['Etiqueta legible y agente adecuado al tipo de fuego', 'DS 594, art. 46']]]
    ]),
    p('conf', 'Ingreso a espacio confinado', 'Trabajo crítico', ['45001'], [
      ['Antes de ingresar', [['Permiso de trabajo firmado por el supervisor', '', 1], ['Medición de oxígeno, gases inflamables y tóxicos', '', 1], ['Energías y flujos bloqueados', '', 1], ['Ventilación suficiente', '', 1]]],
      ['Personas y rescate', [['Vigía permanente en el exterior', '', 1], ['Comunicación probada con el interior', '', 1], ['Equipo de rescate disponible', '', 1], ['Arnés y equipo respiratorio en buen estado', 'DS 594, art. 53', 1]]]
    ])
  ];
};
const VEHICULOS = [['¿El vehículo se encuentra con sus documentos al día?', 'Se debe verificar permiso de circulación, revisión técnica y seguro obligatorio'], ['¿El sistema de dirección del vehículo se encuentra en buenas condiciones?', 'Se debe consultar al conductor por la dirección y girar volante'], ['¿El sistema de frenos se encuentra en buenas condiciones de operación?', 'Se debe consultar a conductor sobre el estado de los frenos'], ['¿El sistema de luces se encuentra en buenas condiciones?', 'Se debe verificar que enciendan luces delanteras, traseras, de freno e intermitentes, deben encontrarse en buenas condiciones'], ['¿Los neumáticos se encuentran en buenas condiciones?', 'Se debe verificar que los neumáticos no se encuentren rotos o gastados, se debe observar banda de rodado'], ['¿El vehículo tiene neumático de repuesto?', ''], ['¿El limpiaparabrisas se encuentra en buenas condiciones?', 'Limpiaparabrisas funcionando'], ['¿La bocina del vehículo se encuentra en buenas condiciones?', 'Se debe tocar bocina para verificar funcionalidad'], ['¿Los cinturones de seguridad se encuentran en buenas condiciones?', 'Verificar que cinturones no se encuentren rasgados o astillados, se debe realizar prueba manual'], ['¿Vehículo cuenta con extintor?', 'Verificar presencia'], ['¿Vehículo cuenta con triángulos?', 'Verificar presencia'], ['¿Vehículo cuenta con gata?', 'Verificar presencia'], ['¿Vehículo cuenta con llave de rueda?', 'Presencia de llave de rueda'], ['¿Los espejos se encuentran en buenas condiciones?', 'Se deben verificar espejos laterales'], ['¿Cuenta con extintor con su fecha de mantención al día?', 'Mantención del extintor adecuada']];
