# SmartEgo Reparaciones

Web de un taller de electrónica. Permite consultar servicios y precios orientativos, explorar el interior de un mando en 3D, probar los sticks y preparar una solicitud de diagnóstico por WhatsApp o correo.

[Descargar la demo, la web y el kit de marca](https://github.com/JMDcore/SmartEgo/releases/download/v0.1.1/SmartEgo-Entrega.zip) · [Puesta en marcha](docs/publicacion.md) · [Guía para trabajar con IA](AGENTS.md)

![Portada de SmartEgo con los puntos interactivos del mando](docs/portada.jpg)

> **Para el taller.**
> La entrega 0.1.1 incluye los destinatarios de **WhatsApp y correo** en la demo y la web compilada. El cliente revisa y envía el mensaje desde su aplicación. Antes de abrir la web a clientes, completa la [lista de publicación](docs/publicacion.md).

## Ver la web sin instalar nada

Descomprime el paquete de la versión 0.1.1 y abre `Demo/SmartEgo.html` en el navegador de un ordenador. La carpeta `Identidad-visual` incluye una [vista general](Identidad-visual/00-Vista-general.jpg). Abre `00-Guia.html` desde esa carpeta para encontrar los logos, las portadas, los avatares, las plantillas y la animación.

El paquete incluye la web estática en `dist/` y el código de esa versión. **Code → Download ZIP** descarga solo los fuentes y recursos de la rama. Para volver a compilar desde cualquier copia, [configura primero los destinatarios](docs/publicacion.md) en `.env.local` y luego ejecuta `npm run build` o `npm run demo`.

## Trabajar con el proyecto

Con Node.js 22.12 o posterior y npm, abre una terminal en la carpeta que contiene `package.json` y ejecuta

```sh
npm ci
npm run dev
```

Abre la dirección que aparece en la terminal. Para parar el servidor pulsa Ctrl+C.

| Quiero… | Dónde empezar |
| --- | --- |
| Configurar contacto o alojar la web | [Guía de publicación](docs/publicacion.md) |
| Cambiar servicios, precios, preguntas o textos | [Contenido aprobado y datos pendientes](docs/contenido.md) |
| Sustituir fotos, logos o iconos | [Imágenes, marca y modelos](docs/imagenes.md) |
| Probar el mando, con o sin hardware | [Comprobador de drift](docs/mando.md) |
| Encargar cambios a una IA o a otra persona | [Mapa del código y criterios de revisión](AGENTS.md) |

## Comandos útiles

| Comando | Resultado |
| --- | --- |
| `npm run comprobar:contacto` | Revisa el formato de los dos destinatarios de producción sin enviar mensajes. Avisa si faltan. |
| `npm run build` | Comprueba TypeScript y genera la web estática en `dist/`. |
| `npm run preview` | Sirve la última compilación para revisarla en local. |
| `npm test` | Ejecuta Playwright sobre `dist/`. Compila primero e instala Google Chrome. |
| `npm run demo` | Crea `demo/SmartEgo.html` con los recursos integrados. |
| `node tests/compilar-simulador.mjs` | Crea `docs/Simulador-drift.html` con señales de ejemplo. |

El sitio usa React, TypeScript, Vite y Three.js. El formulario abre la aplicación elegida y el cliente confirma el envío. El proyecto no incluye un servidor de correo, una base de datos ni una tienda.

Los [créditos de las fotografías y modelos](docs/imagenes.md) y los [avisos de las dependencias](docs/licencias/) acompañan al proyecto. La marca y las piezas gráficas corresponden a SmartEgo.
