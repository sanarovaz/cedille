# Cédille

App web para aprender francés desde cero, prima de Gossen. Anda en iPhone, Windows y Mac, desde el navegador. El curso es un viaje en tren por Francia: arranca sin pintar, y cada unidad que se termina le pone color a una ciudad. La mascota es una ç que busca su palabra.

Esta es la versión de prueba: tres unidades (Toulouse, Marseille y Lyon).

## Qué tiene

- **Viaje**: 3 unidades de cinco lecciones. Una ciudad que no se repasa se va despintando.
- **Teoría**: 14 puntos cortos, con tabla, ejemplos con audio y una pregunta. Se abre sola antes de cada unidad.
- **Historias**: tres capítulos. Tocar una palabra la traduce y la suma al repaso.
- **Practicar**: repaso de lo que está por olvidarse (FSRS-5), palabras nuevas, errores, escuchar y hablar.
- **Palabras**: todas las que ya vio.

No usa Claude: por eso no hay charlas ni corrección de textos libres.

## Publicarla

La app está en https://sanarovaz.github.io/cedille/. GitHub Pages sirve la rama `gh-pages`, que es una copia de `web/`.

`web/` es la app entera: archivos sueltos, sin nada que compilar. Se sube tal cual a cualquier lugar que sirva páginas por https, como GitHub Pages. En el iPhone se abre con Safari y se agrega con Compartir, Agregar a inicio. Sin https no andan el micrófono ni el uso sin internet.

Después de cambiar algo en `web/`, correr `python3 armar_sw.py`: actualiza la lista de archivos que se guardan para usarla sin internet.

## Archivos

En `web/`:

- `curso.js`, `vocabulario.js`, `teoria.js`, `historias.js`, `lugares.js`: el contenido. Para corregir una frase, se cambia ahí. Las unidades salen de `CURSO`: si se suma una, hay que sumarla también en los otros cuatro y dibujar su ciudad.
- `nucleo.js` y `ejercicios.js`: la memoria, las lecciones y la corrección del francés (acentos, apóstrofos, terminaciones mudas).
- `puente.js`: lo que depende del aparato (voz, micrófono, guardado). Un programa de Windows reemplazaría sólo este archivo, y sumaría Claude.
- `app.js`, `leccion.js`, `teorias.js`, `historia.js`, `viaje.js`, `estilo.css`: las pantallas.
- `voz-….bin` y `voces.js`: todo lo que dice la app, grabado. Salen de `voces/grabar.py`, que graba sólo lo que falta: hay que correrlo al sumar frases. Lo que no esté grabado lo dice la voz del aparato.
- `sw.js`: el uso sin internet. Sale de `sw.plantilla.js`.
- `mundo/`, `posiciones.js` y los íconos: salen de `dibujos/`.

`dibujos/mundo.js` describe el mundo en 3D y `dibujos/dibujar.py` lo convierte en imágenes. `mapa.py` arma el mapa de Francia.

## Datos

El avance queda en el navegador de cada aparato, con una copia del día anterior de uso. Para pasarlo a otro, en Ajustes se guarda un archivo y se abre allá. El habla la transcribe el navegador, que puede mandar el audio a su propio servicio.

## De terceros

Letra [TeX Gyre Heros](https://www.gust.org.pl/projects/e-foundry/tex-gyre/heros), una Helvetica libre (GUST Font License), recortada a los signos que se usan. Íconos de [Lucide](https://lucide.dev) (ISC). Voces hechas con [Piper](https://github.com/OHF-Voice/piper1-gpl): `siwis`, a partir de [SIWIS](https://datashare.is.ed.ac.uk/handle/10283/2353) (CC BY 4.0), y `upmc`, a partir de [upmc-pierre](https://github.com/marytts/upmc-pierre-data) (CC BY-SA 4.0). Contorno de Francia de [Natural Earth](https://www.naturalearthdata.com), vía [world-atlas](https://github.com/topojson/world-atlas). Para los dibujos, [three.js](https://threejs.org) (MIT).
