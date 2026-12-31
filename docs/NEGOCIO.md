# Negocio, lanzamiento y comunidad
## El modelo
| Entrada | Cómo | Límite que nos ponemos |
|---|---|---|
| Avisos | Uno por anillo; cien en toda la historia | Nunca a mitad de un juego |
| Compras | Todo por US$5 o una pieza por US$0,50 | Nada exclusivo de pago |
| PC y otras tiendas | US$5, sin avisos | Mismo contenido |
| Donación | Voluntaria | No da ventajas |

**La cuenta que importa:** quien termina los cien anillos deja unos US$0,20 en avisos; quien compra todo deja US$4,25. Una compra vale por 21 partidas completas con avisos. El juego debe enamorar, no interrumpir.

## Simulación del primer año
`node tools/ganancias.mjs` (20.000 vueltas; los supuestos están arriba del archivo y se pueden cambiar). **No es una promesa.** Descuenta la tarifa de las tiendas y un gasto básico; no descuenta impuestos ni tu tiempo.

| Escenario (12 meses) | Instalaciones | Anuncios US$ | Compras US$ | PC US$ | Neto malo (P10) | Neto medio (P50) | Neto bueno (P90) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Sin promoción | 2.118 | 18 | 49 | 224 | -22 | **135** | 349 |
| Comunidad constante | 29.278 | 476 | 1.101 | 1.693 | 1.033 | **2.620** | 4.557 |
| Un video se vuelve viral | 491.379 | 6.903 | 17.071 | 13.630 | 18.650 | **35.935** | 60.763 |

El renglón realista para una marca nueva sin promoción es el primero. El tercero depende de la suerte y no debe usarse para planear gastos.

## Lanzamiento por etapas
| Etapa | Qué se hace | Se pasa cuando |
|---|---|---|
| 0. Autor | Tú y tres personas cercanas juegan diez anillos | No hay errores que bloqueen |
| 1. Web | Se une con `main` y sale la página | 50 personas pasan del anillo 5 |
| 2. Prueba en Play | Prueba cerrada con quienes ya jugaron en la web | 14 días sin cierres graves |
| 3. Play, 20 % → 100 % | Publicación gradual | Calificación de 4,3 o más |
| 4. PC | itch.io primero; luego Steam con lista de deseos | 500 deseados antes de vender |
| 5. Las demás | Epic, Microsoft, Amazon, GOG | Solo si Steam paga el esfuerzo |

**Qué medir sin recoger datos:** las cifras que da cada tienda, las estrellas, los comentarios y cuántas personas escriben. El juego no envía nada.

## Riesgos
| Riesgo | Respuesta |
|---|---|
| Nadie se entera | Es el más probable. Por eso la comunidad empieza antes de la tienda |
| Lo ven como copia | Mostrar primero la historia y los estilos, no las barras de cuidado |
| Anuncios con menores | No activar terceros sin una red certificada y la página de privacidad al día |
| «Mascot» no se puede proteger | Registrar **Ocobo** |
| Una sola persona sostiene todo | Relevo, pruebas automáticas y sin servidor que mantener |

# Comunidad desde cero
Empieza con cero seguidores y sin pauta. Calcula de tres a cinco horas por semana.

| Semanas | Qué se hace | Meta |
|---|---|---|
| 1–2 | Diez personas conocidas juegan mientras las miras en silencio | Diez notas de qué no entendieron |
| 3–4 | Dos videos por semana, de 15 segundos: un capítulo, un estilo, una frase de Ocobo | 100 personas |
| 5–8 | «Muéstrame tu Ocobo»: la gente publica su foto; se destaca una por semana, con permiso | 30 fotos |
| 9–12 | Encuentros escritos por la comunidad; entran dos por versión, con crédito y permiso por escrito | 20 propuestas |
| 13 en adelante | Un colegio, una biblioteca o un vivero siembra ocobos con el juego de excusa | Una alianza |

- **Dónde:** TikTok, Instagram y YouTube cortos con el mismo video; itch.io y Reddit para quienes hacen juegos. Un solo lugar de conversación; Discord solo cuando haya cien personas activas.
- **Tono:** habla Ocobo, con humor y sin pedir «sígueme».
- **Reglas:** respeto, nada de datos de menores, y no se compran seguidores ni reseñas.
- **Diez primeros videos:** la semilla cae · los diez estilos en diez segundos · Vela canta con miedo · Gris y las tijeras · «¿Y a ti quién te cuida?» · cómo se dibuja la tinta · el yarumo y sus hormigas · tararea y te responde · un martes en la rama del caos · una foto de la comunidad.
