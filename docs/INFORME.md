# Reporte completo de Mascot 2.0.0
31 de diciembre de 2026. El detalle vive en cada documento enlazado; aquí está todo en una lectura.

## 1. Qué es
Una mascota virtual 3D con historia. Una semilla, **Ocobo**, cae del Árbol Infinito a tus manos; la cuidas, crece un anillo a la vez y al anillo cien entiendes por qué cayó. Gratis, sin internet, sin cuenta y sin recoger datos. Nueve idiomas. Un solo HTML de 0,9 MB que también sale como app de Android y programa de PC.

**Lo que la hace distinta:** no se muere ni te culpa, su cuento termina, y le enseñas a leer dibujando.

## 2. Qué se hace en una sesión de cinco minutos
1. La saludas: acaricias, abrazas, le estiras el brote.
2. El anillo pide de una a tres cosas: comida, baño, una palabra, un caso, un juego.
3. Tocas «Crecer»: una página de historieta y un regalo.
4. Si quieres más, el Claro tiene nueve juegos y un caso; el Camino, un paseo distinto cada día.

## 3. Lo nuevo de la 2.0.0
| Mecánica | Por qué divierte | Qué queda |
|---|---|---|
| **Doce palabras de tinta** | La primera vez entiende al revés; a la tercera ya es de ustedes | El cuaderno, con tu letra |
| **Ocho frases** | Descubrir qué hacen dos palabras juntas | Sello y página |
| **Casos del Claro** | Un acertijo corto: exactamente una persona miente | Tu decisión, colgada en la cuerda |
| **Cuerpo por partes** | Cada lugar contesta distinto y uno es su favorito | El rincón, descubierto |
| **Pelota** | Pases seguidos entre los dos | Récord y sello |
| **Trazo** | Dibujas el camino mientras ella rebota | Récord y sello |
| **Modo barra (PC)** | Vive sobre la barra de tareas mientras trabajas | Hojas y frutos |
| **Compañía (Android)** | Comer, mimar y escondite sin abrir la app | Todo se suma al volver |

Además: mundo híbrido (3D, dibujo, píxel, trazo y texto con cuerpo en la misma escena), dibujo a doce cuadros opcional y 30 sellos. Detalle: `BIBLIA.md` y `ARTE.md`.

## 4. Controles
La idea: **se maneja tocándola a ella y a su árbol**, no a un tablero. La barra de abajo es una rama; deslizas el dedo por las hojas y el mundo viaja contigo. Todo gesto tiene un botón y una tecla que hacen lo mismo; también funciona con control de juego y con un solo botón. La tabla está en `BIBLIA.md` § 3f, y dentro del juego en Ajustes → Controles.

## 5. Cuánto contenido hay
100 capítulos · 10 decisiones · 4 finales · 100 regalos · 10 estilos de dibujo · 8 lugares · 9 juegos · 12 palabras · 8 frases · casos sin límite · 12 recetas · 5 personajes con 15 recuerdos · 16 encuentros · 30 sellos · tareas y paseos sin fin después del cien.

## 6. Lo medido
| Qué | Resultado | Dónde |
|---|---|---|
| Trabajo del procesador por cuadro, casa con pelota, cometa y arcoíris | 0,8 ms de mediana; 1,2 ms en el peor 5 % (50 cuadros) | Chromium, 412 × 860 |
| Lo mismo viendo todo el árbol | 0,6 y 3,1 ms (60 cuadros) | Chromium, 412 × 860 |
| Leer un signo | Cerca de 3 ms | Node |
| Aciertos del lector de signos | 694 de 720 trazos temblorosos, hechos por programa. La confusión más común: casa leída como pelota | Node |
| Casos con una sola respuesta | 800 de 800 | Prueba automática |
| Ir de una punta a la otra | De 5,7 a 2 segundos | Simulado a 60 cuadros |

**Sin medir:** los cuadros por segundo reales. Aquí el procesador gráfico es simulado (da de 11 a 13) y ese número no sirve para ningún celular.

## 7. Comprobado y sin comprobar
| Comprobado | Sin comprobar |
|---|---|
| 21 pruebas automáticas | Un celular real: instalación, velocidad, batería |
| Dibujar y aprender una palabra, frase, caso, pelota, brote, alzarla, jabón y Trazo, en Chromium | La notificación y el recuadro en un teléfono |
| Una partida vieja abre y conserva todo | La barra en Windows y Mac |
| La barra se abre, se queda encima y vuelve a la casa, en Linux | iPhone y Safari |
| Las tres ediciones de Android compilan y quedan firmadas | Control de juego físico, micrófono y sonido de oído |
| El mensaje que el juego le manda a la notificación | Los textos, con nativos de cada idioma |

## 8. Riesgos
- **Que nadie se entere** es el mayor. El plan sin plata está en `NEGOCIO.md`.
- **El nombre «Mascot»** es difícil de registrar; «Ocobo» sí distingue.
- **La notificación** se puede quitar desde Android 14. Si alguien la quita, el juego respeta y no la vuelve a poner.
- **Patentes:** falta mirar las de reconocer trazos y las del género (`PATENTES.md`).

## 9. Lo que depende de ti
Unir con `main` (saca la página oficial), precio, enlace de donación, nombre, edad del público, cuenta de Play y correo de soporte: `PREGUNTAS.md`.

## 10. Lo que sigue
1. Tu partida: qué está bien y qué está mal.
2. Un celular modesto y un Windows: medir y corregir.
3. Lectores nativos y prueba de accesibilidad con personas.
4. Auditoría (`AUDITORIA.md`), segunda estabilización y tiendas.
