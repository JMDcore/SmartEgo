# Guía de mantenimiento de SmartEgo

SmartEgo Reparaciones es una web en español de España para un taller de electrónica. Su objetivo es explicar los servicios y facilitar una solicitud de diagnóstico. Consulta [README.md](README.md) para arrancarla, [docs/contenido.md](docs/contenido.md) para las decisiones comerciales y [docs/publicacion.md](docs/publicacion.md) para desplegar la web desde el repositorio en un VPS o mini-PC.

## Cómo pedir un cambio a una IA

Abre la carpeta raíz del proyecto en tu editor. Si tu asistente admite archivos de contexto, indícale este documento. Con una conversación nueva puedes empezar con este mensaje.

> Lee AGENTS.md y README.md. Quiero cambiar [qué] en [sección] para que [resultado esperado]. Mantén [lo que debe seguir igual]. Los datos que ha confirmado el taller son [datos]. Comprueba el resultado en móvil y escritorio. Dime qué archivos has modificado, qué has probado y qué falta por confirmar.

Por ejemplo, para actualizar tarifas, indica la familia, el dispositivo, la cantidad en euros y si se debe mostrar como mínimo o rango. Para una incidencia visual adjunta una captura, el navegador y el ancho aproximado. Omite claves, datos de clientes y credenciales.

## Mapa del proyecto

| Cambio | Archivos principales | Qué revisar |
| --- | --- | --- |
| Despliegue y actualizaciones | [docs/publicacion.md](docs/publicacion.md), [src/contacto.json](src/contacto.json) | Destinatarios del formulario, contenido de `dist/`, dominio y HTTPS |
| Catálogo y tarifas | [src/content.ts](src/content.ts), [src/main.tsx](src/main.tsx) | Mínimo del grupo, panel abierto, opciones de dispositivo y selector en remoto |
| Portada y navegación | [src/Hero.tsx](src/Hero.tsx), [src/styles.css](src/styles.css) | Encuadre, puntos, carrusel, navegación por teclado y anclas |
| Marca y redes | [src/Brand.tsx](src/Brand.tsx), [src/BrandMark.tsx](src/BrandMark.tsx), [src/brand.css](src/brand.css), [src/SocialLinks.tsx](src/SocialLinks.tsx) | Cabecera, animación de entrada, pie y perfiles |
| Dónde estamos | [src/contacto.json](src/contacto.json), [src/WorkshopLocation.tsx](src/WorkshopLocation.tsx), [src/workshop-location.css](src/workshop-location.css) | Marcador, enlace a Google Maps, rótulos del [plano](src/images/los-llanos.svg) y créditos |
| Diagnóstico | [src/Diagnosis.tsx](src/Diagnosis.tsx), [src/LocationFields.tsx](src/LocationFields.tsx), [src/sections.css](src/sections.css) | Formulario, revisión, edición, copia, asunto y enlaces |
| Despiece 3D | [src/Joystick.tsx](src/Joystick.tsx), [src/model.ts](src/model.ts), [src/viewer.css](src/viewer.css) | Carga diferida, visibilidad, arrastre, zoom y vistas sin WebGL |
| Piezas del modelo | [src/modelParts.ts](src/modelParts.ts), [src/gamepadGeometry.ts](src/gamepadGeometry.ts), [src/joystickGeometry.ts](src/joystickGeometry.ts) | Materiales y encaje en las vistas montada y separada |
| Test de drift | [src/DriftTester.tsx](src/DriftTester.tsx), [src/gamepad.ts](src/gamepad.ts), [src/tester.css](src/tester.css) | Ejes, desconexión, pestaña inactiva, medición y resumen |
| Recursos y compilación | [src/images.ts](src/images.ts), [index.html](index.html), [vite.config.ts](vite.config.ts) | Rutas y precargas en producción y en la demo de archivo único |

## Decisiones que conviene conservar

- Respeta los servicios confirmados. Ante un precio, plazo, tratamiento de garantía o servicio nuevo sin confirmar, señala la duda al responsable. Los importes actuales son orientativos.
- Los contactos públicos del taller están en [src/contacto.json](src/contacto.json). El proyecto funciona sin `.env.local`. Las variables opcionales `VITE_WORKSHOP_WHATSAPP` y `VITE_WORKSHOP_EMAIL` sustituyen cada valor al compilar si tienen contenido. El formulario abre una aplicación externa y el usuario confirma allí. Evita presentar el borrador como un mensaje enviado. Los secretos de servidor deben quedar fuera del navegador.
- El código postal español es opcional. Se consulta en el navegador, con elección o edición manual si hay varios municipios. Solo se incluye la localidad en el mensaje. Mantén las atribuciones del directorio en [index.html](index.html).
- El plano indica una zona aproximada del taller. Mantén esta distinción respecto a la dirección de envío. El marcador y los enlaces usan las mismas coordenadas de `ubicacion`. Si cambia la zona, revisa el encuadre del plano y conserva los [créditos de OpenStreetMap](docs/imagenes.md#plano-del-taller).
- La marca se corresponde con las tarjetas del taller. Mantén el símbolo original, la variante B en la cabecera y el sello en el pie. La entrada se reproduce una vez por sesión de pestaña y respeta el movimiento reducido. Consulta la [paleta](Identidad-visual/06-Recursos/Paleta-SmartEgo.css) y los [créditos](docs/imagenes.md).
- Conserva las dos imágenes de [src/images/marca](src/images/marca/). Vite las importa directamente. El móvil usa otra orientación del mando. Comprueba los puntos interactivos con ambos encuadres.
- Mantén el desplazamiento libre en la sección 3D, con el mando como vista inicial y el joystick bajo selección. Respeta las alternativas de movimiento reducido y los navegadores sin WebGL 2.
- La medición es orientativa. El simulador queda separado del sitio real. [Prueba del mando](docs/mando.md) explica cómo verificar ambas variantes.

## Verificar un cambio

1. Revisa `git status` y el alcance antes de editar. Trabaja sobre los fuentes y conserva las ediciones ajenas. Regenera los archivos de salida cuando cambien los originales.
2. Usa `npm ci` para instalar desde el lockfile. Ejecuta `npm run build` y luego `npm test` con Chrome instalado. Playwright inicia la vista previa en el puerto 4175. Si ese puerto sirve una compilación anterior, libera la instancia propia antes de probar.
3. Para un cambio acotado, puedes ejecutar solo el archivo relevante, por ejemplo `npm test -- tests/location.spec.ts`. El resto de pruebas cubre el sitio, movimiento, modelos y drift. Al cambiar una regla comercial aprobada, actualiza sus pruebas y documentación.
4. Si cambias la presentación, revisa 320, 390 y 1440 px. Comprueba el final de «Lo arreglamos.», los fundidos del carrusel, el título visible al abrir servicios, el formulario y los controles del visor.
5. Con cambios en rutas o recursos, ejecuta `npm run demo` y abre el HTML sin conexión. Tras modificar contacto, usa también `npm run comprobar:contacto` y revisa los enlaces sin enviar solicitudes reales.
6. Resume las comprobaciones realizadas y las limitaciones. Para cambios de cara al público, revisa la [lista de publicación](docs/publicacion.md#5-comprobar-la-web).
