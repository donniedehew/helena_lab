# helena.play()

Pinball interactivo de Helena con Pikachu, diez Poké Balls y modos 3D y vectorial. [Abrir el juego](https://helena.rodrigohew.com/).

## Desarrollo

Con Node.js 20 o posterior, ejecuta `npm install` y `npm run build`. Sirve el directorio `dist` mediante HTTP. Para publicar, copia su contenido a la raíz del alojamiento.

La escena editable está en `src/scene.js`. El HTML, los controles, los vectores y los modelos originales están en `public`. La compilación genera el JavaScript de Three.js y las variantes de descarga de los modelos.
