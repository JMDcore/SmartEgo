# Publicación y mantenimiento de SmartEgo

[Primera instalación en VPS o mini-PC](../README.md#cómo-publicar-la-web) · [Catálogo](contenido.md) · [Solucionar un problema](#problemas-frecuentes)

## Estado de la entrega

- [x] WhatsApp y correo configurados en la web compilada y en la demo. Se ha confirmado la recepción por los dos canales.
- [x] [Servicios, precios orientativos y plazo medio de 24–48 h](contenido.md) revisados.
- [x] [Comprobador de drift](mando.md) probado con un mando físico. La compatibilidad depende del modelo, el sistema y el navegador.

Cuando el taller elija el dominio y el equipo, completa las [comprobaciones en la dirección definitiva](../README.md#5-comprobar-la-web). Guarda una copia de la entrega fuera del servidor. Si el repositorio pasa a privado, comprueba el acceso del taller con su propia cuenta de GitHub.

## Copiar el ZIP desde tu ordenador

Si el servidor no puede descargar de GitHub, utiliza el archivo `SmartEgo-Web.zip` incluido en la entrega completa. También puedes iniciar sesión en **tu ordenador** y descargar `SmartEgo-Web.zip` desde la [versión 0.1.2](https://github.com/JMDcore/SmartEgo/releases/tag/v0.1.2). Guarda el ZIP sin extraerlo. Abre Terminal o PowerShell en la carpeta de la descarga.

Sustituye `usuario` e `IP_DEL_EQUIPO` por los que usas para entrar por SSH. En un mini-PC dentro de la misma red, utiliza la IP local.

```bash
scp SmartEgo-Web.zip usuario@IP_DEL_EQUIPO:~/SmartEgo-Web.zip
```

También puedes copiar el archivo por USB a la carpeta personal del usuario del mini-PC. En el servidor, vuelve al bloque **Instala la versión 0.1.2** del [paso 3](../README.md#3-instalar-el-servidor-web-y-copiar-la-página). La suma de verificación corresponde al ZIP original. Si lo has recompilado o comprimido tú, sigue [Actualizar la web](#actualizar-la-web).

## Servidor en uso

Si ya tienes un panel de alojamiento, Nginx, Apache o Caddy escuchando en los puertos 80 y 443, crea un sitio separado para el dominio en ese servicio. Evita instalar un segundo servidor en los mismos puertos o reemplazar una configuración compartida.

1. Guarda una copia de la configuración y del sitio anterior.
2. Asigna al dominio una carpeta pública propia y descomprime en ella `SmartEgo-Web.zip`. En una instalación con la entrega completa, copia solo el **contenido** de `dist/`. Deja `index.html` y `assets/` directamente en la carpeta pública.
3. Configura los dos nombres DNS y el certificado para el dominio y `www`. Si utilizas un túnel, apunta al puerto local del sitio que acabas de crear.
4. Abre la página desde otra red. Las rutas parten de `/`. Para publicar bajo una subcarpeta habría que adaptar la base de Vite y volver a compilar.

## Contactos del taller

**Si usas los ZIP publicados, puedes saltarte este apartado.** Al volver a compilar desde los fuentes, crea `.env.local` junto a `package.json` copiando [`.env.example`](../.env.example). Si ya existe, edítalo. En Windows, comprueba que no se ha añadido la extensión `.txt`. Escribe el teléfono con prefijo internacional, solo dígitos. Para España, usa 34 seguido de las nueve cifras.

```dotenv
VITE_WORKSHOP_WHATSAPP=
VITE_WORKSHOP_EMAIL=
```

Git ignora `.env.local`. Vite incorpora las variables `VITE_` al JavaScript que recibe el visitante. Usa exclusivamente datos de contacto públicos del negocio. Mantén las contraseñas y las claves de API fuera de estas variables. Reinicia el servidor de desarrollo después de cambiarlas. Para que el sitio publicado refleje los cambios hay que recompilar y volver a publicar.

## Compilar y probar

En tu ordenador, con Node.js 22.12 o posterior y npm, abre la carpeta de `package.json`. Ejecuta los comandos por orden y corrige cualquier error antes de continuar.

```bash
npm ci
npm run comprobar:contacto
npm run build
npm run preview
```

La comprobación de contacto valida el formato. Si dejas los campos vacíos, la web se podrá compilar pero pedirá al cliente que añada el destinatario. Antes de publicar comprueba ambos valores en la vista previa.

1. Abre la dirección de la terminal. Pulsa **Pedir diagnóstico gratis**, usa datos ficticios y elige **Preparar solicitud**.
2. Revisa el resumen. Comprueba el número de WhatsApp, el destinatario del correo, el asunto y el cuerpo. Cierra los borradores sin enviarlos.
3. El sitio usa `wa.me` y `mailto:`. El envío se confirma en la aplicación elegida. Si el dispositivo carece de aplicación de correo configurada, se puede copiar el texto. **Envío postal** indica cómo llegará el dispositivo al taller.
4. Para detener la vista previa, pulsa Ctrl+C.

| Comando adicional | Resultado |
| --- | --- |
| `npm test` | Ejecuta Playwright sobre `dist/`. Requiere Google Chrome y el puerto 4175 libre. |
| `npm run demo` | Genera `demo/SmartEgo.html` para revisar la web sin conexión. |
| `node tests/compilar-simulador.mjs` | Genera `docs/Simulador-drift.html` con un mando simulado para pruebas. |

## Actualizar la web

Estas instrucciones suponen la instalación de Caddy del [README](../README.md). Cada versión se guarda en una carpeta diferente. El enlace `/srv/smartego/actual` decide cuál se sirve. No hace falta volver a configurar el dominio ni el túnel.

**En tu ordenador**, abre la carpeta que contiene `dist/` después de compilar. Sustituye el usuario y la IP. Si trabajas con una nueva entrega descargada, utiliza su carpeta `dist/`. El nombre `web-02` es un ejemplo, elige uno distinto en cada actualización y usa el mismo en ambos bloques.

```bash
scp -r dist usuario@IP_DEL_EQUIPO:~/web-02
```

**En el servidor**, apunta la ruta que muestra `readlink` antes del cambio. El bloque comprueba los archivos y se detiene si ya hay una versión con ese nombre.

```bash
(
  set -e
  nueva=web-02
  readlink -f /srv/smartego/actual
  cd "$HOME/$nueva"
  test -s index.html
  test -d assets
  sudo mkdir -m 755 "/srv/smartego/$nueva"
  sudo cp -R index.html assets "/srv/smartego/$nueva/"
  sudo chmod -R u=rwX,go=rX "/srv/smartego/$nueva"
  sudo ln -sfn "/srv/smartego/$nueva" /srv/smartego/actual
  readlink -f /srv/smartego/actual
)
```

Recarga el dominio en una pestaña nueva y repite la [comprobación final](../README.md#5-comprobar-la-web). Conserva al menos la versión que acabas de sustituir.

### Volver a la versión anterior

En el servidor, usa la ruta que apuntaste. Este ejemplo vuelve a la primera entrega de la guía.

```bash
test -s /srv/smartego/0.1.2/index.html &&
sudo ln -sfn /srv/smartego/0.1.2 /srv/smartego/actual
readlink -f /srv/smartego/actual
```

## Problemas frecuentes

| Qué ves | Qué comprobar |
| --- | --- |
| La descarga devuelve 404 o pide acceso | Usa la [copia desde tu ordenador](#copiar-el-zip-desde-tu-ordenador) con una cuenta que tenga acceso. |
| La comprobación del ZIP falla | Descarga de nuevo `SmartEgo-Web.zip` de la versión indicada. Comprueba que no sea la entrega completa ni el ZIP de los fuentes. |
| Aparece la bienvenida de Caddy o una página vacía | Revisa `ls -l /srv/smartego/actual/`. Deben aparecer `index.html` y `assets/`. Valida el archivo con `sudo caddy validate --config /etc/caddy/Caddyfile` y recarga con `sudo systemctl reload caddy`. |
| El VPS no responde por HTTPS | Revisa los registros `A` y `AAAA` de los dos nombres, los puertos 80 y 443 y los [registros de Caddy](https://caddyserver.com/docs/running#using-the-service) con `sudo journalctl -u caddy -n 50 --no-pager`. |
| El túnel falla o muestra 502 | Prueba `curl -I http://127.0.0.1:8080` en el mini-PC. Si responde 200, revisa el servicio HTTP de ambas rutas, `systemctl is-active cloudflared` y el estado del túnel en Cloudflare. |
| La página sigue mostrando la versión anterior | Comprueba `readlink -f /srv/smartego/actual`. Recarga sin caché y revisa la caché del proveedor si la activaste. |
| Falta el número o el correo al preparar una solicitud | Revisa [los contactos de la compilación](#contactos-del-taller) y vuelve a generar `dist/`. |

Mantén el sistema al día con `sudo apt update` y `sudo apt upgrade`. Programa los reinicios necesarios cuando afecten lo menos posible al taller. Comprueba periódicamente la renovación del dominio y los accesos del responsable.
