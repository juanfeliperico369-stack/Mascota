# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Mascot

> **Protocolo del autor (vale para toda IA y manda sobre lo viejo): `PROTOCOLO-AUTOR.md`.** Las skills del ecosistema están en `.claude/skills/` y `.agents/skills/`; cómo instalarlas en cada IA: `docs/SKILLS-ECOSISTEMA.md`.

Lee en este orden: `docs/RELEVO.md`, `docs/PLAN.md`, `docs/PEDIDOS.md` y la skill `mascota-desarrollo`.

- **Comprobar:** `npm run construir && npm run prueba`. Las pruebas largas, solo cuando el autor las pida.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`. Nunca llaves de firma en el repositorio.
- **Al terminar:** estados en el plan y los pedidos, una línea en `docs/BITACORA.md` y el relevo al día.
