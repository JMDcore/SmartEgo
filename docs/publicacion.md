# Publicación y mantenimiento de SmartEgo

[Inicio](../README.md) · [Cambiar los contactos](#contactos-del-taller) · [Actualizar](#actualizar-la-web) · [Resolver problemas](#problemas-frecuentes)

## Preparar la web en tu ordenador

Si aún no tienes el proyecto, sigue los [pasos del README](../README.md#cómo-publicar-la-web) para clonarlo con Git. Necesitas Node.js 22.12 o posterior y npm. Si ya has generado y revisado `dist/`, pasa a [Instalar en el servidor](#instalar-en-el-servidor).

### Contactos del taller

La web y la demo usan el WhatsApp y el correo de [src/contacto.json](../src/contacto.json). Puedes [compilar directamente](#compilar-y-probar).

- **Para cambiar los contactos del taller**, edita `whatsapp` y `email` en ese archivo. Escribe el teléfono con prefijo internacional y solo dígitos. Para España, usa 34 seguido de las nueve cifras.
- **Para probar otros destinatarios en tu equipo**, copia [`.env.example`](../.env.example) como `.env.local` junto a `package.json`. Rellena solo `VITE_WORKSHOP_WHATSAPP` o `VITE_WORKSHOP_EMAIL` si quieres sustituir uno de los dos. Los campos vacíos conservan los datos del taller.

Git ignora `.env.local`, pero los valores usados al compilar son visibles en el navegador. Utiliza solo contactos públicos. Si cambias las variables, reinicia el servidor de desarrollo. Antes de publicar, retira los valores de prueba y vuelve a compilar.

### Compilar y probar

Abre una terminal en la carpeta que contiene `package.json`. Ejecuta los comandos en orden y corrige cualquier error antes de continuar.

```bash
npm ci
npm run comprobar:contacto
npm run build
npm run preview
```

La comprobación de contacto valida el formato de los dos destinatarios sin enviar mensajes. Antes de publicar, revísalos en la vista previa.

1. Abre la dirección de la terminal. Pulsa **Pedir diagnóstico gratis**, usa datos ficticios y elige **Preparar solicitud**.
2. Revisa el resumen. Comprueba el número de WhatsApp, el destinatario del correo, el asunto y el cuerpo. Cierra los borradores sin enviarlos.
3. El sitio usa `wa.me` y `mailto:`. El envío se confirma en la aplicación elegida. Si el dispositivo carece de aplicación de correo configurada, se puede copiar el texto. **Envío postal** indica cómo llegará el dispositivo al taller.
4. Para detener la vista previa, pulsa Ctrl+C. La carpeta `dist/` contiene la web que vas a publicar. Si ya la has publicado y quieres cambiarla, ve a [Actualizar la web](#actualizar-la-web).

| Comando adicional | Resultado |
| --- | --- |
| `npm test` | Ejecuta Playwright sobre `dist/`. Requiere Google Chrome y el puerto 4175 libre. |
| `npm run demo` | Genera `demo/SmartEgo.html` para revisar la web sin conexión. |
| `node tests/compilar-simulador.mjs` | Genera `docs/Simulador-drift.html` con un mando simulado para pruebas. |

## Instalar en el servidor

El **dominio** es la dirección que escribirán los clientes. El **servidor** es el equipo que les entregará la página. Puedes contratar ambos por separado. La web está preparada para funcionar en la raíz del dominio, sin instalar Node.js ni montar una base de datos en el servidor.

| Elige una ruta | Qué implica |
| --- | --- |
| **A · VPS** | Alquilas un servidor con IP pública. La web sigue disponible aunque se vaya la luz en el taller. |
| **B · Mini-PC** | Aprovechas un equipo que ya tienes encendido. Con [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) funciona incluso con CG-NAT o IP dinámica, sin abrir puertos en el router. Dependes de la conexión del local y del túnel. |

Sigue los **pasos 1 a 3**, elige **[4A](#4a-vps)** o **[4B](#4b-mini-pc)** y termina con el **[paso 5](#5-comprobar-la-web)**. Las instrucciones usan Ubuntu Server 24.04 LTS en un equipo nuevo o una máquina virtual dedicada. Si ya hay otras webs en el equipo, conserva su configuración y consulta las [indicaciones para un servidor en uso](#servidor-en-uso).

### 1. Comprar el dominio

1. Crea una cuenta que controle el taller en un registrador, por ejemplo [OVHcloud para dominios .es](https://www.ovhcloud.com/es-es/domains/tld/es/). Si ya tienes dominio, entra en su panel.
2. Busca el nombre del negocio con `.es` o `.com`. Comprueba que esté disponible, revisa la ortografía y compara el coste del primer año con el de **renovación anual**.
3. Registra el dominio con los datos del titular y un correo al que ya tengas acceso. Para estas dos rutas basta con el dominio y la gestión de DNS. Puedes prescindir de los extras de alojamiento, constructor web y certificado.
4. Completa la compra, atiende los correos de verificación y activa la renovación automática y la verificación en dos pasos. Guarda los códigos de recuperación.
5. Localiza **Zona DNS** y **Servidores de nombres** en el panel. En el paso 4 usarás uno de estos dos apartados. Si el dominio ya tiene correo o una web, guarda primero una copia de los registros.

En toda la guía, sustituye `example.com` por el dominio comprado, **sin** `https://` ni barras. El nombre `www.example.com` incluye el prefijo `www.`.

### 2. Preparar el equipo

#### A · Si eliges VPS

1. En un proveedor de VPS, por ejemplo [Hetzner Cloud](https://docs.hetzner.com/cloud/servers/getting-started/creating-a-server/), crea un servidor en una región cercana. Selecciona **Ubuntu 24.04 LTS** y **IPv4 pública**. Para servir estos archivos puedes empezar con una instancia pequeña. Comprueba la cuota total, incluida la IP.
2. Elige el acceso por [clave SSH](https://ubuntu.com/server/docs/how-to/security/openssh-server/). Si aún no tienes una, ejecuta `ssh-keygen -t ed25519` en la terminal de **tu ordenador**, elige una frase de paso y conserva la ruta sugerida si está libre. Si el archivo ya existe, evita sobrescribirlo. Sube al proveedor solo el contenido de `.ssh/id_ed25519.pub` de tu carpeta de usuario. Puedes abrir el archivo `.pub` con un editor de texto.
3. En el cortafuegos del proveedor, permite **TCP 80 y 443** desde Internet. Permite el puerto SSH, normalmente **TCP 22**, desde tu IP de administración. Conserva el acceso a la consola del proveedor por si cambia tu IP.
4. Copia la IPv4 y el usuario que indique el proveedor. En Terminal o PowerShell escribe `ssh usuario@IP_DEL_VPS` con esos valores. [Comprueba la huella del servidor](https://docs.hetzner.com/cloud/servers/getting-started/connecting-to-the-server/) antes de aceptar la primera conexión. Cuando veas el nombre del servidor en la terminal, sigue en el paso 3.

#### B · Si eliges mini-PC

1. Si ya dispone de Ubuntu Server y tienes un usuario con permisos `sudo`, puedes usarlo. Si el equipo tiene datos u otro sistema que quieras conservar, haz una copia y usa una máquina virtual o un disco aparte.
2. Para una instalación nueva, descarga la imagen **Server** de [Ubuntu 24.04 LTS](https://releases.ubuntu.com/24.04/), prepara un USB de arranque y sigue el [asistente de instalación](https://ubuntu.com/tutorials/install-ubuntu-server). Comprueba el disco de destino antes de confirmar. Crea tu usuario y contraseña.
3. Conéctalo a Internet, preferiblemente por cable, y desactiva la suspensión automática. Inicia sesión en el propio mini-PC. También puedes habilitar OpenSSH al instalar y entrar desde la misma red con `ssh usuario@IP_LOCAL`. Para consultar la IP local usa `hostname -I` en el mini-PC.

### 3. Instalar el servidor web y copiar la página

El lugar de ejecución se indica antes de cada bloque. Si aparece un error, resuélvelo antes de continuar.

**En el VPS o mini-PC**, instala Caddy una sola vez. Este bloque usa el [repositorio estable oficial](https://caddyserver.com/docs/install#debian-ubuntu-raspbian). Si ya has instalado Caddy y las herramientas de este bloque, pasa a copiar la web.

```bash
sudo apt update
sudo apt install -y curl gnupg dnsutils debian-keyring debian-archive-keyring apt-transport-https
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod 644 /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
caddy version
```

**Copia la web desde tu ordenador.** Abre una terminal en la carpeta del proyecto, junto a `dist/`. Sustituye `usuario` e `IP_DEL_EQUIPO` por los que usas para entrar por SSH. Para el mini-PC puedes usar su IP local desde la misma red.

```bash
scp -r dist usuario@IP_DEL_EQUIPO:~/web-01
```

Si has compilado en el propio servidor, puedes ejecutar `cp -R dist "$HOME/web-01"` en lugar de usar `scp`. También puedes copiar `dist/` por USB y llamarla `web-01` dentro de tu carpeta personal. Usa un nombre nuevo cada vez para evitar mezclar versiones.

**En el servidor**, activa la primera versión con este bloque. Al terminar debes ver `/srv/smartego/web-01`. Para los cambios posteriores, sigue [Actualizar la web](#actualizar-la-web).

```bash
(
  set -e
  cd "$HOME/web-01"
  test -s index.html
  test -d assets
  sudo install -d -m 755 /srv/smartego
  sudo mkdir -m 755 /srv/smartego/web-01
  sudo cp -R index.html assets /srv/smartego/web-01/
  sudo chmod -R u=rwX,go=rX /srv/smartego/web-01
  sudo ln -sfn /srv/smartego/web-01 /srv/smartego/actual
  readlink -f /srv/smartego/actual
)
```

Publica únicamente `index.html` y `assets/`. Deja el código, las guías, `.git` y `.env.local` fuera de la carpeta pública.

### 4A. VPS

**Apunta el dominio a la IP pública.** En la zona DNS del proveedor que gestiona el dominio, crea o edita estos dos registros. Deja el tiempo de caché (TTL) por defecto.

| Tipo | Nombre | Destino |
| --- | --- | --- |
| A | `@` o vacío, según el panel | IPv4 pública del VPS |
| A | `www` | La misma IPv4 pública |

Si hay una página de aparcamiento, sustituye sus entradas web. Evita duplicar direcciones o dejar un `CNAME` en `www` junto al nuevo `A`. Si aparece un `AAAA` para esos nombres, comprueba que la IPv6 llegue al mismo servidor o retira ese registro obsoleto. Conserva los registros de correo. Si usas Cloudflare para gestionar el DNS de esta ruta, selecciona **Solo DNS**.

Comprueba ambos nombres desde el VPS. Deben devolver la IP asignada. Si ves la anterior, espera a que caduque la caché DNS.

```bash
dig +short A example.com
dig +short A www.example.com
```

Si el [cortafuegos de Ubuntu](https://ubuntu.com/server/docs/how-to/security/firewalls/) está activo (`sudo ufw status`), permite la web con `sudo ufw allow 80/tcp` y `sudo ufw allow 443/tcp`. Mantén el acceso SSH antes de cambiar reglas.

**Configura Caddy.** Sustituye las dos apariciones de `example.com` por tu dominio antes de pegar este bloque. Caddy [obtiene y renueva los certificados HTTPS](https://caddyserver.com/docs/automatic-https) y redirige el tráfico HTTP.

```bash
cat > "$HOME/Caddyfile.smartego" <<'CADDY'
example.com, www.example.com {
	root * /srv/smartego/actual
	encode zstd gzip
	file_server
}
CADDY
sudo caddy validate --config "$HOME/Caddyfile.smartego" --adapter caddyfile &&
sudo install -m 644 "$HOME/Caddyfile.smartego" /etc/caddy/Caddyfile &&
sudo systemctl enable --now caddy &&
sudo systemctl reload caddy
```

Si la validación falla, corrige el bloque y repítelo. Si todo ha ido bien, pasa directamente al **[paso 5](#5-comprobar-la-web)**.

### 4B. Mini-PC

**Sirve la web solo en el propio equipo.** Este bloque deja Caddy escuchando en la [interfaz local](https://caddyserver.com/docs/caddyfile/directives/bind). Mantén cerrados los puertos del router.

```bash
cat > "$HOME/Caddyfile.smartego" <<'CADDY'
http://:8080 {
	bind 127.0.0.1
	root * /srv/smartego/actual
	encode zstd gzip
	file_server
}
CADDY
sudo caddy validate --config "$HOME/Caddyfile.smartego" --adapter caddyfile &&
sudo install -m 644 "$HOME/Caddyfile.smartego" /etc/caddy/Caddyfile &&
sudo systemctl enable --now caddy &&
sudo systemctl reload caddy
curl -I http://127.0.0.1:8080
```

Comprueba que aparece **200 OK**. Tanto Caddy como el conector del túnel deben estar en el mismo sistema, también si usas una máquina virtual.

**Conecta el dominio a Cloudflare.**

1. Entra en [Cloudflare](https://dash.cloudflare.com/), añade tu dominio y elige el plan que vayas a utilizar. Puedes empezar por el gratuito. Si el dominio ya figura como **Activo**, pasa al túnel.
2. Compara los registros importados con la copia del paso 1. Conserva los que usas, especialmente los de correo (`MX` y `TXT`). Si está activo DNSSEC, sigue la [guía de cambio de servidores de nombres](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) para desactivarlo en el registrador antes del cambio.
3. En **Servidores de nombres** del registrador, sustituye los anteriores por los que te asigna Cloudflare. Guarda y espera a que el dominio figure como **Activo**. Si desactivaste DNSSEC, vuelve a configurarlo siguiendo esa misma guía. El dominio se sigue renovando en el registrador.

**Crea el [túnel permanente](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/).**

1. En **Networking → Tunnels → Create a tunnel**, ponle el nombre `smartego` y elige el conector `cloudflared` si te lo pregunta.
2. Elige Linux / Debian y la arquitectura del equipo. Consulta `dpkg --print-architecture` si tienes dudas. Copia en el mini-PC los comandos que muestra el panel para instalar el conector **como servicio**. Contienen una credencial propia del túnel. Guárdala fuera del repositorio y evita compartir capturas del comando.
3. Cuando veas el conector conectado, abre **Routes → Add route → Published application**. Crea estas dos rutas y deja vacío el campo de ruta o *Path*. Si el panel separa tipo y URL, selecciona **HTTP** y escribe `127.0.0.1:8080` en la URL.

| Subdominio | Dominio | Servicio |
| --- | --- | --- |
| Vacío | `example.com` | `http://127.0.0.1:8080` |
| `www` | `example.com` | `http://127.0.0.1:8080` |

El panel crea las entradas DNS para el túnel. Si indica que ya existen, revisa las entradas de aparcamiento de esos dos nombres antes de reemplazarlas. **No apuntes el dominio a la IP local del mini-PC.**

**Comprueba el túnel.** Debe figurar como **Healthy** y el comando `systemctl is-active caddy cloudflared` debe mostrar `active` dos veces. Espera al certificado del dominio en **SSL/TLS → Edge Certificates**. Para redirigir las visitas HTTP, activa [Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/) si todos los sitios del dominio admiten HTTPS.
Mantén el mini-PC encendido y conectado. Los visitantes entran con su navegador habitual.

### 5. Comprobar la web

- [ ] Con el móvil **sin wifi**, abre `https://example.com` y `https://www.example.com` usando tu dominio. Comprueba que cargan sin avisos y que `http://` lleva a `https://`.
- [ ] Revisa el menú, las fotos, los servicios y el despiece 3D en móvil y ordenador. [Prueba del mando](mando.md).
- [ ] Baja a **Dónde estamos**. Comprueba que el plano y **Ver en Google Maps** abren el mismo punto aproximado en Los Llanos de Aridane.
- [ ] Pulsa **Pedir diagnóstico gratis** con datos de prueba. Comprueba que WhatsApp y correo preparan el mensaje con los destinatarios correctos. Puedes cerrar ambos borradores sin enviarlos.
- [ ] Al cerrar la terminal, vuelve a visitar la web. En el siguiente reinicio del equipo, confirma que los servicios arrancan solos.

Si algo falla, revisa los [problemas frecuentes](#problemas-frecuentes). Guarda una copia de la web fuera del servidor y conserva los accesos del taller al dominio, alojamiento y repositorio.

## Servidor en uso

Si ya tienes un panel de alojamiento, Nginx, Apache o Caddy escuchando en los puertos 80 y 443, crea un sitio separado para el dominio en ese servicio. Evita instalar un segundo servidor en los mismos puertos o reemplazar una configuración compartida.

1. Guarda una copia de la configuración y del sitio anterior.
2. Asigna al dominio una carpeta pública propia y copia en ella solo el **contenido** de `dist/`. Deja `index.html` y `assets/` directamente en la carpeta pública.
3. Configura los dos nombres DNS y el certificado para el dominio y `www`. Si utilizas un túnel, apunta al puerto local del sitio que acabas de crear.
4. Abre la página desde otra red. Las rutas parten de `/`. Para publicar bajo una subcarpeta habría que adaptar la base de Vite y volver a compilar.

## Actualizar la web

Si el alojamiento publica automáticamente desde `main`, comprueba el resultado del despliegue en su panel y [revisa la web](#5-comprobar-la-web). Para una instalación manual, guarda una copia de la versión que está en uso.

**Descarga los cambios** en el ordenador donde compilas. Si clonaste el repositorio, abre la carpeta del proyecto y ejecuta `git status`. Si estás en `main`, sigues a `origin/main` y no hay cambios locales, ejecuta `git pull --ff-only`. Si has hecho cambios propios, revísalos y guárdalos antes de actualizar. Si usaste un ZIP, descarga la última versión de `main` y extráela en una carpeta nueva.

**Vuelve a [compilar y probar](#compilar-y-probar)** con los contactos y ajustes de tu instalación. Publica el contenido de la nueva carpeta `dist/` con el mismo método que usaste la primera vez. Si utilizas un panel u otro servidor, consulta [Servidor en uso](#servidor-en-uso).

### Cambiar de versión con Caddy

Si seguiste el [paso 3](#3-instalar-el-servidor-web-y-copiar-la-página), cada versión se guarda en una carpeta diferente. El enlace `/srv/smartego/actual` decide cuál se sirve. No hace falta volver a configurar el dominio ni el túnel.

**En tu ordenador**, abre la carpeta que contiene `dist/` después de compilar. Sustituye el usuario y la IP. Elige un nombre distinto en cada actualización y úsalo en ambos bloques. Aquí usaremos `web-02`.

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

Recarga el dominio en una pestaña nueva y repite la [comprobación final](#5-comprobar-la-web). Conserva al menos la versión que acabas de sustituir.

### Volver a la versión anterior

En el servidor, usa la ruta que apuntaste. Este ejemplo vuelve a la primera versión instalada.

```bash
test -s /srv/smartego/web-01/index.html &&
sudo ln -sfn /srv/smartego/web-01 /srv/smartego/actual
readlink -f /srv/smartego/actual
```

## Problemas frecuentes

| Qué ves | Qué comprobar |
| --- | --- |
| Aparece la bienvenida de Caddy o una página vacía | Revisa `ls -l /srv/smartego/actual/`. Deben aparecer `index.html` y `assets/`. Valida el archivo con `sudo caddy validate --config /etc/caddy/Caddyfile` y recarga con `sudo systemctl reload caddy`. |
| El VPS no responde por HTTPS | Revisa los registros `A` y `AAAA` de los dos nombres, los puertos 80 y 443 y los [registros de Caddy](https://caddyserver.com/docs/running#using-the-service) con `sudo journalctl -u caddy -n 50 --no-pager`. |
| El túnel falla o muestra 502 | Prueba `curl -I http://127.0.0.1:8080` en el mini-PC. Si responde 200, revisa el servicio HTTP de ambas rutas, `systemctl is-active cloudflared` y el estado del túnel en Cloudflare. |
| La página sigue mostrando la versión anterior | Comprueba `readlink -f /srv/smartego/actual`. Recarga sin caché y revisa la caché del proveedor si la activaste. |
| Aparece otro número o correo al preparar una solicitud | Revisa si `.env.local` o el entorno de compilación sustituyen [los contactos del taller](#contactos-del-taller) y vuelve a generar `dist/`. |

Mantén el sistema al día con `sudo apt update` y `sudo apt upgrade`. Programa los reinicios necesarios cuando afecten lo menos posible al taller. Comprueba periódicamente la renovación del dominio y los accesos del responsable.

## Pruebas realizadas

- [x] Recepción de solicitudes confirmada por WhatsApp y correo en las pruebas del taller.
- [x] [Servicios, precios orientativos y plazo medio de 24–48 h](contenido.md) revisados.
- [x] [Comprobador de drift](mando.md) probado con un mando físico. La compatibilidad depende del modelo, el sistema y el navegador.
