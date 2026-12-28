# Servicios, textos y decisiones del taller

[Volver al inicio](../README.md) · [Revisión para publicar](publicacion.md)

## Catálogo confirmado

El taller ha indicado estas cuatro familias. La lista se mantiene en [src/content.ts](../src/content.ts). Las fotos y los ejemplos técnicos del despiece ilustran el trabajo y no amplían la oferta.

| Familia | Servicios |
| --- | --- |
| Smartphones y iPhone | Cambios de pantalla y batería, problemas de carga, cámaras y reparación de placas base |
| PC, portátiles y Mac | Mantenimiento, software, cambios de batería y pantalla, clonación y restauración de discos, mejoras y asistencia remota |
| Consolas y mandos | Puertos HDMI y de carga, cambio de ventilador interno, drift del joystick, fallos al pulsar los botones, mods y mejoras |
| Electrónica general | Soldadura, reparación de fuentes de alimentación, fusibles y componentes SMD |

En el formulario, la modalidad en remoto aparece para ordenadores. El selector sigue esas cuatro familias. «Tablet» y «Otro» están fuera del catálogo vigente. La portada destaca mandos, móviles y portátiles. Sus puntos interactivos corresponden a los servicios del catálogo.

## Precios orientativos

Los importes actuales se muestran como precios de partida orientativos. El taller puede ajustarlos por dispositivo. En [src/content.ts](../src/content.ts), busca `services` y modifica `prices` dentro de la familia correspondiente. Usa importes en euros sin el símbolo de moneda.

| Dispositivo | Precio desde |
| --- | --- |
| Mando | 20 € |
| Consola | 30 € |
| iPhone | 35 € |
| Portátil y MacBook | 35 € |
| PC de sobremesa | 40 € |

Una familia cerrada muestra el menor precio numérico de sus dispositivos. Por eso «Consolas y mandos» indica «Desde 20 €». Los 20 € corresponden al grupo de mandos. No se indica un precio específico para sustituir un joystick. Para mostrar «según modelo» usa `from: null`. Una lista de tarifas vacía muestra «A consultar». Revisa ambos estados del desplegable y el test de tarifas de [tests/site.spec.ts](../tests/site.spec.ts) al modificar precios.

## Condiciones que muestra la web

- El diagnóstico se presenta como gratuito y el presupuesto se cierra antes de reparar.
- Las 24–48 horas se presentan como una media. El plazo depende del fallo y de la disponibilidad de piezas.
- El texto aprobado es «Garantía en todas las reparaciones». Consulta al taller antes de añadir una duración o cambiar la cobertura.
- El formulario ofrece entrega en taller o por correo postal. Antes del envío, el cliente espera a recibir los datos del taller.
- «Dónde estamos» muestra la zona de la avenida Enrique Mederos, en Los Llanos de Aridane. La ubicación es aproximada. El taller confirma la dirección para los envíos.

## Dónde cambiar cada texto

- [src/content.ts](../src/content.ts) contiene categorías, dispositivos, navegación, ventajas, pasos, preguntas y puntos de las fotos.
- [src/Hero.tsx](../src/Hero.tsx) contiene el titular y la presentación. [src/main.tsx](../src/main.tsx) contiene los títulos de secciones, garantía y cierre.
- [src/Diagnosis.tsx](../src/Diagnosis.tsx) genera el asunto, el mensaje y los enlaces de WhatsApp y correo. [src/SocialLinks.tsx](../src/SocialLinks.tsx) contiene los tres perfiles.
- [src/contacto.json](../src/contacto.json) contiene la zona, la localidad y las coordenadas del taller. [src/WorkshopLocation.tsx](../src/WorkshopLocation.tsx) sitúa el marcador en el plano y genera el enlace de Google Maps.
- [index.html](../index.html) define el título de la pestaña, la descripción y los iconos.

Al aprobar un cambio, actualiza el texto, los ejemplos y las pruebas que expresan la decisión anterior. Comprueba también las [piezas para redes](../Identidad-visual/), que son archivos independientes.
