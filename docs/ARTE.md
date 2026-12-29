# Arte
**Origen:** todo se dibuja con el código de este repositorio. No hay imágenes de terceros ni modelos comprados. Las letras son Grandstander y Balsamiq Sans, con licencia SIL OFL 1.1 (`AVISO-LEGAL.md`).

## Ocobo
Cuerpo de semilla, capucha de bellota, orejas de hoja, un diente torcido que nunca cambia y los anillos en la panza. La copa crece con la historia. **No cambies** el diente, los anillos ni la capucha: son la marca.

## Dirección
Novela gráfica un poco áspera: tinta gruesa e irregular, tramas de puntos, colores planos y viñetas inclinadas.

| Papel | Tinta | Sol | Rosa | Hoja | Madera |
|---|---|---|---|---|---|
| `#FFFDF3` | `#17152A` | `#FFC21A` | `#F0569A` | `#5DBB63` | `#6E4A35` |

## Los diez estilos
0 tinta · 1 acuarela · 2 grabado · 3 riso · 4 negro · 5 neón · 6 crayón · 7 vitral · 8 píxel · 9 manuscrito. Se programan en `src/js/gl.js` y `src/js/luz.js`: cada uno cambia luz, contorno, textura y papel. Al tocar uno, revisa cara, sombra y texto en los diez.

## La luz (1.2.0)
La sombra real entra por la misma función que dibuja cada estilo (`pinta`): en tinta sale en puntos, en grabado con rayas, en acuarela con mancha. `ACEPTA` (`src/js/luz.js`) dice cuánto relieve, brillo, aire y etalonaje recibe cada estilo.

| Recurso | Cómo está hecho | Dónde se ve |
|---|---|---|
| Ruido procedural | Ruido de valor en capas | Nubes, niebla, madera, hojas, montes |
| Geometría procedural | Todo el mundo y Ocobo salen de fórmulas (`forma.js`) | Todo |
| Texturas PBR, normales y rugosidad | Ocho materiales que se generan al abrir: pintura, madera, piedra, metal, hoja, agua, tela y loza | Pisos, muebles, tinas |
| Oclusión ambiental | Huecos de cada material y oclusión en pantalla | Bajo Ocobo y entre objetos |
| Cielo HDRI panorámico | Panorama propio de alto rango, sin fotos; alumbra y se refleja | Brillos y luz de ambiente |
| Sombras direccionales suaves | Mapa de sombra con nueve muestras y calado de hojas | Suelo y muebles |
| Reflejo planar | La escena vista desde abajo del piso o del agua | Madera lustrada, lluvia, poza |
| Dispersión subsuperficial | Aproximada: borde de sombra cálido y hojas a contraluz | Ocobo, hojas |
| Partículas | Polen, hojas, luciérnagas, nieve y lluvia | Según hora y rama |
| Luz y niebla volumétricas | Recorrido por el mapa de sombra | Rayos entre las hojas, bruma |
| Ciclo de día y noche | El sol y la luna se mueven con la hora del equipo | Sombra, color y cielo |
| Dispersión atmosférica | Rayleigh por espesor de aire y halo del sol | Atardeceres |
| Nubes volumétricas | Nueve pasos con luz propia, cortadas en tonos planos | Cielo |
| Cáustica | Dos redes de ruido cruzadas | Poza |
| Luz de borde Fresnel | Aproximación de Schlick con el color del cielo | Contornos |
| Resplandor emisivo | Lo que pasa de blanco se extiende | Sol, luna, lámparas, luciérnagas |
| Desenfoque de movimiento | De la cámara, al cambiar de lugar; se apaga con «Menos movimiento» | Recorridos |
| ACES y etalonaje | Curva ACES con tono de cada rama en las sombras | Imagen final |

**Tres niveles:** 2, todo; 1, sin reflejo, sin oclusión en pantalla, sin rayos ni desenfoque; 0, el dibujo anterior. Baja solo si el equipo no alcanza; «Luz y efectos» lo apaga a mano.

## Reglas
- Sirve de inspiración una técnica, nunca un personaje, una pose o una lámina ajena.
- Un adorno nuevo lleva su capítulo: aparece en la historia antes que en el ropero.
- Íconos legibles a 24 px y con distinta silueta, no solo distinto color.
- Portada e íconos: `node tools/iconos.mjs`.
