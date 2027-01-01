# Relevo · prompt maestro
Copia esto para la IA que siga:

> Continúas **Mascot**, el juego de mascota virtual 3D de OneZero (Infinite Tree), en `juanfeliperico369-stack/Mascota`. Lee, en orden: `PROTOCOLO-AUTOR.md`, este archivo, `docs/PLAN.md`, `docs/PEDIDOS.md`, `docs/BIBLIA.md` y la skill `mascota-desarrollo`. Contesta al autor en español de Colombia, con pocas palabras. No entregues demos: cada versión sale completa. Comprueba con `npm run construir && npm run prueba`; las pruebas largas, solo si el autor las pide. No audites a otras IA. Al terminar, actualiza el plan, los pedidos, la bitácora y este relevo.

## Dónde estamos
**Sección cerrada el 1 de enero de 2027 por pedido del autor.** Continúa la IA central, desde `ENTREGA-FINAL-2.0.0.md`. El juego entero: `INFORME.md`.

Versión 2.0.0 completa unida con `main` el 31 de diciembre con permiso del autor. Página: https://juanfeliperico369-stack.github.io/Mascota/pagina.html · juego: https://juanfeliperico369-stack.github.io/Mascota/. Lo comprobado y lo que falta: `ACTUALIDAD.md`. Lo que depende del autor: `PREGUNTAS.md`.

## Reglas que no cambian
- Rama y luego PR cuando el autor lo pida. Nunca directo a `main`; nunca `push --force`.
- Ninguna llave, clave ni dato personal en el repositorio.
- Ningún arte, música, texto o código ajeno. Ningún nombre de IA en lo que ve el jugador.
- Un aviso por anillo, como máximo. Todo se puede ganar jugando.
- No romper la partida `mascota.v1`: si cambia la forma, se convierte en `limpia()`.
- Un texto nuevo va en los nueve idiomas o el constructor no arma.

## Comandos
| Para | Comando |
|---|---|
| Armar todo | `npm run construir` |
| Probar | `npm run prueba` |
| Android | `gradle -p android assembleRelease` (firma: `LLAVES.md`) |
| PC | `node tools/pc.mjs [pc\|premium] win` |
| Íconos y portada | `node tools/iconos.mjs` |
| Todo en un HTML | `node tools/todo.mjs` |

## Lo primero que haría
Un celular modesto en la mano: medir, probar la notificación y el recuadro, y pulir los primeros cinco minutos. Después, el modo barra en Windows.
