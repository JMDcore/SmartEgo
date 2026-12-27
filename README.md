# SmartEgo Reparaciones

Web del taller con catálogo de reparaciones, despiece 3D de un mando, test de drift y solicitudes de diagnóstico por WhatsApp o correo.

![Portada de SmartEgo Reparaciones](docs/portada.jpg)

## Cómo publicar la web

Con Git y Node.js 22.12 o posterior, clona el proyecto e instala las dependencias en tu ordenador.

```bash
git clone https://github.com/JMDcore/SmartEgo.git
cd SmartEgo
npm ci
```

Guarda una copia de [`.env.example`](.env.example) con el nombre `.env.local` y [añade el número de WhatsApp y el correo del taller](docs/publicacion.md#contactos-del-taller). Después, genera la web y ábrela en la dirección que indique la terminal.

```bash
npm run comprobar:contacto
npm run build
npm run preview
```

Publica solo el contenido de **`dist/`** en la raíz del dominio. La [guía de despliegue](docs/publicacion.md) explica cómo registrar el dominio y configurar HTTPS en un [VPS](docs/publicacion.md#4a-vps) o en un [mini-PC](docs/publicacion.md#4b-mini-pc).

## Ayuda con IA

Abre la carpeta del proyecto en un editor con IA y pídele que lea [AGENTS.md](AGENTS.md). Ahí encontrará el mapa del código, las decisiones del taller y las pruebas.

> Lee AGENTS.md, README.md y docs/publicacion.md. Quiero publicar la web en [VPS o mini-PC]. Tengo [sistema operativo y dominio, si ya lo tengo]. Guíame paso a paso y dime cómo comprobar que funciona.
