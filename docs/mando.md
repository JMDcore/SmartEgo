# Despiece y prueba de drift

[Volver al inicio](../README.md) · [Origen de imágenes y modelos](imagenes.md)

## Despiece

En «Mandos» aparece primero el mando completo. El joystick solo se abre al seleccionarlo. En móvil la primera animación espera hasta que se vea el 85 % del visor o, si es más alto, el 85 % del espacio disponible bajo la cabecera. La animación se pausa al salir de pantalla. Se puede seguir desplazando la página en todo momento.

Selecciona un número para ver una fase. Arrastra el modelo o usa las flechas del teclado para girarlo. El botón circular detiene y reanuda el giro automático. En «Ampliar despiece» puedes acercarte hasta el 300 %. Con el zoom activo, el arrastre y las flechas desplazan la imagen. Pulsa el porcentaje para volver al encuadre inicial y la cruz o Escape para cerrar.

Con movimiento reducido, la vista inicial aparece despiezada. Si falta WebGL 2 se pueden consultar las dos vistas estáticas de reserva.

## Comprobar la interfaz sin mando

1. Desde el código, ejecuta `npm ci` y luego `node tests/compilar-simulador.mjs`.
2. Abre `docs/Simulador-drift.html`. En el paquete de entrega también se encuentra en `Demo/`.
3. Selecciona una señal de ejemplo y pulsa **Medir en reposo** cuando los puntos se detengan.

El simulador usa entradas artificiales en un archivo aparte. Permite revisar la interfaz y los cálculos. La conexión física depende del dispositivo, del sistema y del navegador.

## Prueba con un mando real

El comprobador ya se ha probado con un mando físico. Para comprobar otro modelo o repetir la prueba en el dominio del taller, sigue estos pasos.

1. Abre «Test de drift» en el menú o visita `/#test-drift`. Si el navegador limita el acceso a mandos en un archivo local, abre la web en una pestaña independiente por HTTPS o en localhost. La detección depende de la [Gamepad API del navegador](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API).
2. Conecta el mando con un cable USB de datos o emparéjalo por Bluetooth. Pulsa un botón del mando con la página activa. Si aparecen varios, selecciona el que quieras probar. En mandos con distribución personalizada, comprueba los cuatro ejes y confirma su asignación.
3. Desplaza cada stick hasta el borde y suéltalo. Verás sus coordenadas X e Y y la distancia al centro. La referencia verde se puede ajustar del 0 al 30 %. El 10 % inicial es orientativo y solo cambia la comparación visual.
4. Deja el mando sobre la mesa y pulsa «Medir en reposo». Tras 0,7 segundos para soltarlo, se registran 2,5 segundos de señal. El informe muestra la media de las distancias al centro y el máximo de cada stick. Si repites, también se ve la media anterior.
5. Con «Pedir revisión» se añaden los resultados al texto editable de la solicitud. Las lecturas se procesan en el navegador. El formulario solo se comparte si decides enviarlo.

Los diales muestran la señal que expone el navegador. El mando, el sistema y los juegos pueden aplicar sus propios filtros. En diagonal, la distancia puede superar el 100 % del recorrido de un solo eje. La prueba orienta sobre el comportamiento de los sticks y por sí sola no determina la causa de una avería.

Para evitar confundir un giro deliberado con una desviación, la prueba guiada espera que cada stick alcance el 40 % y que ambos vuelvan por debajo de ese valor. Si un stick se queda atascado, consulta su lectura en directo. El muestreo se interrumpe si hay un movimiento amplio, cambia el mando, se pierde la señal o la prueba deja de estar visible.
