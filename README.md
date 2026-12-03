# GymLog PWA

Aplicación de una sola página organizada como recetario-pwa: `index.html`, `styles.css`, `app.js`, `manifest.json`, `service-worker.js` e `icons/`.

## Ejecutar

Con Node.js y npm, abre una terminal en esta carpeta:

http-server

Visita http://localhost:8080. Detén el servidor con Ctrl+C. Usa el mismo comando en los siguientes arranques. La primera ejecución requiere internet para descargarlo.

## Secciones

1. **Mis rutinas:** selecciona un día de la semana para consultar sus rutinas. Crea, edita o elimina rutinas y añade sus ejercicios, series y repeticiones. Incluye un temporizador de descanso de 60 segundos con sonido mediante AudioContext. Hay rutinas iniciales de ejemplo para lunes, miércoles y viernes.
2. **Registrar serie:** selecciona un ejercicio, registra peso y repeticiones y consulta o elimina las series de hoy.
3. **Ejercicios:** busca, crea, edita o elimina fichas con grupo muscular, postura, respiración y error común. Consulta la técnica en fichas desplegables.

Los días representan una semana recurrente, no fechas del calendario. Eliminar un ejercicio lo retira de las rutinas y elimina las que queden vacías, previa confirmación. Editarlo actualiza las rutinas. El historial conserva el nombre del ejercicio tal como se registró.

## Persistencia y modo offline

El plan se guarda en `gymlog_plan_v2` y las series en `gymlog_historial` dentro de localStorage. Se conserva el historial de la versión anterior. No hay cuentas ni sincronización entre dispositivos. Mantén la misma dirección y puerto para acceder a los mismos datos; borrar los datos del sitio elimina el historial y el plan.

Espera «Lista para usar sin conexión» antes de desconectar. Todos los recursos se precargan en `gymlog-v2`. Para actualizar desde la versión anterior, abre con conexión y recarga cuando se instale el nuevo Service Worker. El único Service Worker del proyecto es `service-worker.js`. No borres el almacenamiento para actualizar.

El modo PWA necesita localhost o HTTPS. No funciona al abrir index.html por doble clic. Puedes instalar desde el menú del navegador o con el botón cuando esté disponible. El audio en segundo plano depende del navegador; al volver a la app el temporizador recalcula el tiempo transcurrido.

## Comprobación manual

- Crea una rutina en martes, agrega dos ejercicios, cambia sus objetivos y recarga. Comprueba que sigue en martes.
- Crea y edita un ejercicio. Úsalo en una rutina y registra una serie. Elimina el ejercicio y verifica que la serie se conserva.
- Prueba los campos vacíos, cantidades negativas y repeticiones fraccionarias.
- En DevTools → Network activa Offline después de la primera carga, recarga, cambia de sección y prueba guardar, editar y eliminar.
- Inicia el descanso, cambia de sección y espera al aviso de finalización.

