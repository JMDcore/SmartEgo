# SmartEgo Reparaciones

Web del taller con catálogo, precios orientativos, despiece 3D, comprobador de drift y solicitudes de diagnóstico por WhatsApp o correo.

[**Descargar la entrega completa**](https://github.com/JMDcore/SmartEgo/releases/download/v0.1.2/SmartEgo-Entrega.zip) · [Solo la web para el servidor](https://github.com/JMDcore/SmartEgo/releases/download/v0.1.2/SmartEgo-Web.zip) · [Editar la web](#editar-la-web)

Si te han pasado la entrega completa, **extrae el ZIP y abre `LEEME.html`**. Tendrás esta guía en el navegador, con botones para copiar los comandos.

![Portada de SmartEgo con los puntos interactivos del mando](docs/portada.jpg)

| Qué quieres hacer | Qué necesitas |
| --- | --- |
| Ver la web en tu ordenador | Descomprime **SmartEgo-Entrega.zip** y abre `Demo/SmartEgo.html`. |
| Publicarla con tu propio dominio | Sigue los pasos de abajo con **SmartEgo-Web.zip**. Lleva la misma web que `dist/`. |
| Usar el logo y las imágenes de redes | Abre `Identidad-visual/00-Guia.html`. [Vista general](Identidad-visual/00-Vista-general.jpg). |
| Cambiar precios, fotos o textos | Usa los archivos de la entrega completa o clona este repositorio. [Guía de mantenimiento](AGENTS.md). |

**La web y la demo de la versión 0.1.2 ya llevan configurados el WhatsApp y el correo del taller.** El cliente revisa la solicitud y confirma el envío en su aplicación. La opción **Code → Download ZIP** de GitHub descarga el código fuente y requiere [configurar el contacto y compilar](docs/publicacion.md).

## Cómo publicar la web

El **dominio** es la dirección que escribirán los clientes. El **servidor** es el equipo que les entregará la página. Puedes contratar ambos por separado. La web está preparada para funcionar en la raíz del dominio, sin instalar Node.js ni montar una base de datos en el servidor.

| Elige una ruta | Qué implica |
| --- | --- |
| **A · VPS** | Alquilas un servidor con IP pública. Es la opción que recomiendo si quieres que la web siga disponible aunque se vaya la luz en el taller. |
| **B · Mini-PC** | Aprovechas un equipo que ya tienes encendido. Con [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) funciona incluso con CG-NAT o IP dinámica, sin abrir puertos en el router. Dependes de la conexión del local y del túnel. |

Sigue los **pasos 1 a 3**, elige **[4A](#4a-vps)** o **[4B](#4b-mini-pc)** y termina con el **[paso 5](#5-comprobar-la-web)**. Las instrucciones usan Ubuntu Server 24.04 LTS en un equipo nuevo o una máquina virtual dedicada. Si ya hay otras webs en el equipo, conserva su configuración y consulta las [indicaciones para un servidor en uso](docs/publicacion.md#servidor-en-uso).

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

Desde aquí los comandos se ejecutan **en el VPS o en el mini-PC**. Copia los bloques en orden. Si aparece un error, resuélvelo antes de continuar.

**Instala Caddy** una sola vez. Este bloque usa el [repositorio estable oficial](https://caddyserver.com/docs/install#debian-ubuntu-raspbian). Si ya has instalado Caddy y las herramientas de este bloque, pasa a la descarga de la web.

```bash
sudo apt update
sudo apt install -y curl unzip gnupg dnsutils debian-keyring debian-archive-keyring apt-transport-https
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod 644 /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
caddy version
```

**Descarga la web** en tu carpeta de usuario. Si el repositorio es privado, usa en su lugar la [copia desde tu ordenador](docs/publicacion.md#copiar-el-zip-desde-tu-ordenador).

```bash
cd "$HOME"
curl -fL https://github.com/JMDcore/SmartEgo/releases/download/v0.1.2/SmartEgo-Web.zip -o SmartEgo-Web.zip
```

**Instala la versión 0.1.2.** El bloque comprueba que el ZIP coincide con la entrega, lo descomprime y apunta la carpeta `actual` a esa versión. Al final debe aparecer `/srv/smartego/0.1.2`.

```bash
(
  set -e
  cd "$HOME"
  echo '8d5527b9bd0357bdfe3e7950d8ff34b202c03fb87cfa7277c576b2075e838c32  SmartEgo-Web.zip' | sha256sum -c -
  carpeta=$(mktemp -d)
  unzip -q SmartEgo-Web.zip -d "$carpeta"
  test -s "$carpeta/index.html"
  test -d "$carpeta/assets"
  sudo install -d -m 755 /srv/smartego/0.1.2
  sudo cp -R "$carpeta/index.html" "$carpeta/assets" /srv/smartego/0.1.2/
  sudo chmod -R u=rwX,go=rX /srv/smartego/0.1.2
  sudo ln -sfn /srv/smartego/0.1.2 /srv/smartego/actual
  readlink -f /srv/smartego/actual
)
```

El servidor solo debe mostrar `index.html` y `assets/`. Mantén fuera de la carpeta pública el paquete completo, el código, las guías, `.git` y los archivos de configuración.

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
- [ ] Revisa el menú, las fotos, los servicios y el despiece 3D en móvil y ordenador. [Prueba del mando](docs/mando.md).
- [ ] Pulsa **Pedir diagnóstico gratis** con datos de prueba. Comprueba que WhatsApp y correo preparan el mensaje con los destinatarios correctos. Puedes cerrar ambos borradores sin enviarlos.
- [ ] Al cerrar la terminal, vuelve a visitar la web. En el siguiente reinicio del equipo, confirma que los servicios arrancan solos.

¿Algo no carga? Consulta [problemas frecuentes, actualización y vuelta atrás](docs/publicacion.md#problemas-frecuentes). Guarda una copia de la entrega completa y los accesos del taller al dominio, alojamiento y repositorio.

## Editar la web

Solo para cambiar el código. Con Node.js 22.12 o posterior y npm, abre una terminal en la carpeta que contiene `package.json`. [Configura los dos contactos en `.env.local`](docs/publicacion.md#contactos-del-taller) antes de compilar.

```bash
npm ci
npm run dev
```

Abre la dirección que aparece en la terminal. Para parar, pulsa Ctrl+C. El proyecto usa React, TypeScript, Vite y Three.js.

| Tarea | Guía |
| --- | --- |
| Modificar servicios, precios, plazos o datos de contacto | [Contenido del taller](docs/contenido.md) y [contacto](docs/publicacion.md#contactos-del-taller) |
| Cambiar fotos, logos o iconos | [Imágenes, marca y modelos](docs/imagenes.md) |
| Compilar, probar, actualizar o restaurar | [Guía de publicación](docs/publicacion.md) |
| Pedir cambios a una IA | [Mapa del código e instrucciones](AGENTS.md) |
| Consultar los recursos de terceros | [Créditos](docs/imagenes.md) y [licencias de las dependencias](docs/licencias/) |
