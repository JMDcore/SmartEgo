# Imágenes de SmartEgo

La portada y los servicios usan fotografías de terceros bajo la [licencia de Unsplash](https://unsplash.com/license). Son imágenes ilustrativas y no documentan trabajos realizados por SmartEgo. Los archivos WebP están en `src/images/` y también se incluyen en la demo sin conexión.

| Uso | Archivo | Autor y enlace a la foto |
| --- | --- | --- |
| Mando en portada | `mando.webp` | [Sanju Pandita](https://unsplash.com/photos/64Fn96ThK5U) |
| Móvil con la pantalla rota | `iphone.webp` | [Rahul Himkar](https://unsplash.com/photos/jIK2TATWgFM) |
| Interior de un portátil | `portatil.webp` | [Ritupon Baishya](https://unsplash.com/photos/0-3Pj0vXhQY) |
| Consolas y mandos | `consola.webp` | [Amanz](https://unsplash.com/photos/uY6ZORCOCAM) |
| Smartphones y iPhone | `pantalla.webp` | [Fotografia Lui Vlad](https://unsplash.com/photos/g8BkrK3gwwU) |
| Electrónica general | `ventilador.webp` | [maks_d](https://unsplash.com/photos/M7x8l9aSc7A) |
| Interior de una torre de PC | `pc.webp` | [Đào Hiếu](https://unsplash.com/photos/ns-SfUrMUw4) |

Para cambiar las fotos de portada hay que actualizar las descripciones y las coordenadas de los puntos en `src/content.ts`. En escritorio la foto del mando se gira 180 grados y las coordenadas corresponden a esa vista. En pantallas de hasta 760 px de ancho, `src/styles.css` muestra la foto en su orientación original, con los botones a la izquierda y la cruceta a la derecha. Los puntos se sitúan en las mismas piezas invirtiendo ambas coordenadas y las guías salen hacia la derecha.

## Plano del taller

El [plano de Los Llanos de Aridane](../src/images/los-llanos.svg) y el trazado de la avenida Enrique Mederos se han dibujado con datos de [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Conserva el enlace de atribución visible junto al plano.

El plano es un dibujo local de la zona. La web abre Google Maps al pulsar el dibujo o el botón. Para desplazar el marcador dentro del mismo encuadre, edita las coordenadas de [src/contacto.json](../src/contacto.json) y comprueba el resultado en móvil y escritorio. Si cambia la calle, actualiza también el dibujo y los rótulos.

## Modelos y marca

Los dos despieces son ilustraciones técnicas en Three.js. El joystick se construye en `src/joystickGeometry.ts` y el mando en `src/gamepadGeometry.ts`. Comparten piezas, geometrías y acabados en `src/modelParts.ts`. La cámara, la iluminación, el giro y las guías se controlan en `src/model.ts`. El propio visor se usó para renderizar `mando-montado.webp`, que se muestra mientras carga el modelo, y las vistas `joystick.webp` y `mando-3d.webp` para navegadores sin WebGL 2.

El mando es un diseño propio para SmartEgo. La forma de la carcasa, los controles, el circuito, los componentes internos y sus marcas son ilustrativos. La posición de cada pieza y la secuencia de desmontaje pueden variar según el fabricante y la revisión.

Para las proporciones de la carcasa del módulo del joystick se tomaron como referencia los [planos de la serie RKJXV de Alps Alpine](https://tech.alpsalpine.com/assets/catalog/product-catalog-mu-all.en.pdf#page=3). El módulo original de potenciómetros y su mecanismo de retorno se pueden ver en el [despiece de iFixit](https://www.ifixit.com/News/48944/heres-why-ps5-joysticks-drift-and-why-theyll-only-get-worse). La [guía de sustitución del DualSense v2](https://www.ifixit.com/Guide/DualSense+Controller+v2+Joystick+Replacement/190931) documenta las 14 soldaduras del módulo. Para la versión magnética se consultaron las imágenes del [recambio Hall de Favor Union](https://www.zedlabz.com/products/hall-sense-analog-internal-thumbstick-3d-modules-for-sony-ps5-playstation-5-2-pack-favor-union).

La placa, las pistas, el acabado de la goma y las distancias entre las piezas abiertas son ilustrativos. La animación sirve para explicar el mecanismo. Para identificar un recambio concreto hay que consultar su propia ficha técnica.

La [cabecera](../src/Brand.tsx) combina el [símbolo de las tarjetas](../src/images/marca/logo1.jpeg) con el nombre en Archivo y la palabra «Reparaciones» en Manrope. El [sello circular original](../src/images/marca/logo2.jpeg) se conserva en el pie de página. Para compilar la web hay que mantener ambos archivos en `src/images/marca/`.

La entrada de 1,2 segundos y el gesto al pasar el ratón usan las [piezas vectoriales](../src/BrandMark.tsx) de la variante B y [animaciones CSS](../src/brand.css). El logo vuelve al original de las tarjetas en reposo. La entrada se muestra una vez por sesión de pestaña al abrir la portada desde arriba. Se puede omitir con un toque, una tecla o desplazando la página. Ambas animaciones respetan la preferencia de movimiento reducido.

Los [iconos del navegador](../src/icons/) muestran únicamente el símbolo de la cabecera. El [favicon de la pestaña](../src/icons/favicon.png) se exporta a 64 × 64 px desde la [silueta vectorial](../src/favicon.svg). Tiene el exterior transparente, el interior oscuro y los trazos reforzados para tamaños pequeños. El acceso directo de iOS conserva su fondo opaco de 180 × 180 px con margen para las esquinas redondeadas.
