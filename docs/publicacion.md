# Puesta en marcha y entrega al taller

[Volver al inicio](../README.md) · [Revisar el catálogo](contenido.md)

## 1. Configuración de los destinatarios

- [x] **WhatsApp del taller** confirmado e incluido en la entrega 0.1.1 con prefijo internacional.
- [x] **Correo del taller** confirmado e incluido en la misma entrega.

La demo y la web estática del paquete `SmartEgo-Entrega.zip` ya tienen los dos destinos. Si vas a compilar de nuevo, configúralos antes. El archivo `.env.local` queda fuera del repositorio y del paquete. Sin esas variables, el cliente tendrá que añadir el destinatario manualmente.

Copia [`.env.example`](../.env.example) en la misma carpeta que `package.json` y llama a la copia `.env.local`. Si ya existe, edita la copia existente. En Windows comprueba que no se haya añadido la extensión `.txt`. Rellena el texto a la derecha de cada signo igual. Para un teléfono español, escribe 34 seguido de las nueve cifras, sin espacios ni signo más.

```dotenv
VITE_WORKSHOP_WHATSAPP=
VITE_WORKSHOP_EMAIL=
```

En un alojamiento que compile el código, también se pueden definir las dos variables en la configuración de compilación. Reinicia el servidor de desarrollo después de cambiarlas. Para publicar los cambios hay que recompilar y sustituir los archivos publicados.

**Visibilidad.** Git ignora `.env.local`, pero Vite incorpora los valores `VITE_` al JavaScript que recibe el visitante. Usa exclusivamente datos de contacto públicos del negocio. Mantén las contraseñas y las claves de API fuera del código, de estas variables y de los ejemplos que compartas.

## 2. Comprobar el resultado

Desde la raíz del proyecto, con Node.js y npm instalados, ejecuta cada comando por separado.

```sh
npm ci
npm run comprobar:contacto
npm run build
npm run preview
```

La comprobación de contacto termina con un aviso mientras falte un campo o el formato sea incorrecto. Se puede compilar y revisar la demo con los campos vacíos. Este control solo valida el formato.

1. Abre la dirección de la vista previa y pulsa **Pedir diagnóstico gratis**.
2. Usa datos de prueba. Pulsa **Preparar solicitud** y revisa el resumen.
3. Pulsa **WhatsApp** y confirma que se propone el número correcto. Cierra el borrador sin enviarlo.
4. Vuelve y pulsa **Correo electrónico**. Con una aplicación de correo configurada, revisa el destinatario, el asunto y el texto. Si el dispositivo no abre el correo, se puede copiar el mensaje.
5. Con el taller avisado, comprueba la recepción real por los dos canales. Evita usar datos de clientes durante las pruebas.

La web usa enlaces `wa.me` y `mailto:`. El cliente envía desde su aplicación. Preparar la solicitud, por sí solo, no avisa al taller. **Envío postal** describe cómo llegará el dispositivo al taller y es independiente del canal de contacto.

## 3. Revisar antes de abrir a clientes

- [ ] Confirmar la recepción de una solicitud de prueba en el WhatsApp y el correo del taller.
- [ ] Validar el [catálogo, los importes mínimos y el plazo de 24–48 h](contenido.md).
- [ ] Concretar cobertura y duración de la garantía, condiciones del diagnóstico, dirección, horario y envíos.
- [ ] Revisar con el titular los textos legales y de privacidad e incorporarlos a la web.
- [ ] Revisar la portada en móvil y escritorio, los perfiles sociales y las imágenes ilustrativas.
- [ ] Hacer una [prueba con un mando físico](mando.md) y comprobar el formulario desde un móvil.
- [ ] Asegurar la titularidad y el acceso del taller al dominio, alojamiento y código. Si el repositorio pasa a privado, comprobar que el taller puede acceder.

## 4. Publicar una versión revisada

En una VPS o un ordenador con servidor web, configura un dominio con HTTPS y sirve **solo el contenido de `dist/`** en la raíz del sitio. El archivo `index.html` debe quedar en la raíz pública junto a `assets/`. El código fuente, las guías, `.git` y los ficheros de entorno se conservan fuera de ese directorio.

La compilación usa rutas desde la raíz del dominio. Si el sitio se aloja en una subcarpeta, configura la base de Vite y comprueba las rutas antes de publicar. Mantén una copia de la última compilación válida para poder restaurarla. Verifica los canales y el test de drift sobre la URL definitiva.

## Más adelante

El correo automático se ha pospuesto. Si se retoma con un servicio como Resend, el envío requerirá una parte de servidor, un remitente verificado, protección contra abusos y gestión de errores. Docker también es opcional. Para esta versión basta con servir archivos estáticos.
