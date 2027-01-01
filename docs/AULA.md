# Aula de BitQuest

## Docentes

Abre **Mi aula → Registrarme** con tu invitación privada de 32 caracteres. Cada invitación crea una sola cuenta docente. Comparte únicamente el código de grupo de 12 caracteres que aparece en tu panel. Puedes cambiarlo tras las altas. Cada profesor gestiona un grupo y cada alumno pertenece a uno.

Pulsa **Actualizar** para recibir las últimas entregas. Busca el alias y pulsa su ficha. Las barras apiladas muestran los intentos diarios, con los aciertos en verde y los fallos en naranja. Pulsa cualquier día para leer las cifras. La comparación semanal exige cinco respuestas en cada semana. El apartado por concepto permite distinguir falta de práctica y errores. Una ficha sin actividad muestra un guion en precisión.

El análisis prioriza errores pendientes, conceptos con al menos cinco intentos y menos del 60 % de aciertos, repasos vencidos y, después, la siguiente etapa. Los resultados se calculan en el dispositivo y sirven para orientar la práctica. Para evaluación oficial haría falta corregir y verificar cada respuesta en el servidor.

## Alumnos

Regístrate con el código del profesor, un alias inventado y una contraseña exclusiva. El alias admite letras latinas sin acentos, números, guion y guion bajo. Se guarda en minúsculas. Usa entre 10 caracteres y 72 bytes de contraseña. El identificador de Auth utiliza un dominio reservado sin buzón real. No se solicita nombre ni correo y no hay recuperación automática. Para incidencias de acceso, contacta con el responsable del proyecto.

En **Mi aula** puedes salir o descargar un informe. Este archivo contiene el alias y los indicadores de actividad, sin la contraseña ni el contenido de las rondas. Se puede abrir en **Profesor → Abrir informes** desde una sesión individual. Se lee localmente. Mantén en privado tanto las copias como los informes.

El aula guarda la evolución, la configuración, las preguntas pendientes y los resultados en Supabase. Conserva los 35 últimos días con actividad y los diez últimos intentos por concepto. Los totales son acumulados. El profesor recibe los indicadores y las fechas, sin el perfil completo. El responsable del proyecto controla la conservación y las bajas. Eliminar una cuenta docente afecta a los perfiles de su grupo. Prepara la conservación o traslado de datos antes de gestionar bajas.

## Administración

- En el editor SQL privado del proyecto, el administrador puede emitir una invitación por docente. Ejecuta una vez por alta y comunica el resultado en privado.

```sql
insert into bq.invites default values returning code;
```

- Para una instalación independiente usa un proyecto dedicado. La migración de supabase/migrations instala un disparador en auth.users que exige invitación para todas las altas de ese proyecto. Despliega la función register con la verificación JWT activada. Las variables VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY y VITE_SUPABASE_ANON sustituyen los identificadores públicos incluidos en el cliente. No uses claves secretas ni service_role en el cliente.
- La puerta de entrada de register comprueba el JWT público anon legado y la función valida el formato. El permiso de matrícula depende de la invitación verificada en PostgreSQL. Revisa la [migración de claves de Supabase](https://supabase.com/docs/guides/getting-started/api-keys) antes de la retirada de las claves heredadas. Mantén las claves de servidor dentro de Supabase.
- El [plan gratuito](https://supabase.com/pricing) puede suspender el proyecto tras una semana inactivo. Comprueba su estado antes del curso y al volver de vacaciones. No se han activado servicios de pago.
