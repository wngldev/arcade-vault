---
spec: 01-ui-screens
state: Implementado
date: 2026-07-25
depends_on: []
---

## Objetivo

Implementar las cinco pantallas visuales de Arcade Vault en Next.js como rutas del App Router,
replicando fielmente el diseño de los templates de referencia sin lógica de juego real.

---

## Scope

### Dentro del scope
- Componente `Nav` con logo, links de navegación, contador de créditos, botón de auth y panel móvil
- Pantalla `Biblioteca`: hero animado, barra de búsqueda, chips de categoría, grid de tarjetas con efecto tilt
- Pantalla `Detalle`: portada del juego, tags, estadísticas, botones de acción y leaderboard lateral
- Pantalla `Reproductor`: HUD de stats, pantalla CRT con animaciones CSS (enemigos + nave), modal de fin de juego y overlay de pausa — sin lógica de juego real
- Pantalla `Auth`: tabs Login/Registro, campos de formulario, botones OAuth (Google, GitHub) — solo visual, cualquier credencial es aceptada
- Pantalla `Salón de la Fama`: podio top-3, tabla completa de scores por juego
- Estado de navegación interno en `app/page.tsx` (misma estrategia que el template: un estado `route` que decide qué pantalla renderizar)
- Datos de juegos estáticos en un archivo TypeScript (`lib/data.ts`)
- Estilos globales que respetan el sistema de tokens CSS ya definido en `app/globals.css`

### Fuera del scope
- Lógica de juego real (física, controles, colisiones, puntuación real)
- Autenticación real con backend (NextAuth, Supabase, OAuth funcional)
- Persistencia de scores en base de datos
- API routes
- Tests

---

## Modelo de datos

### `lib/data.ts`

```ts
export type Category = "TODOS" | "ACCIÓN" | "PUZZLE" | "DEPORTES" | "PLATAFORMA";

export interface Game {
  id: string;
  title: string;
  short: string;       // descripción corta para la tarjeta
  long: string;        // descripción larga para la pantalla de detalle
  cat: Exclude<Category, "TODOS">;
  cover: string;       // clase CSS que determina el gradiente de portada
  color: "cyan" | "magenta" | "yellow";  // color del botón principal
  best: number;        // mejor puntuación global (dato estático)
  plays: number;       // número de partidas jugadas (dato estático)
}

export const GAMES: Game[] = [ /* array de juegos hardcodeados */ ];
export const CATS: Category[] = ["TODOS", "ACCIÓN", "PUZZLE", "DEPORTES", "PLATAFORMA"];
```

### Tipo de navegación (en `app/page.tsx`)

```ts
type Route =
  | { name: "biblioteca" }
  | { name: "detalle"; id: string }
  | { name: "player"; id: string }
  | { name: "auth" }
  | { name: "salon" };
```

No se introduce ningún otro modelo de datos nuevo. Los scores del leaderboard
se generan con una función `seededScores(seed, count)` que produce datos
ficticios deterministas — misma lógica que el template original.

---

## Plan de implementación

1. Crear `lib/data.ts` con los tipos `Game`, `Category`, `Route` y el array `GAMES` estático.
2. Crear `lib/utils.ts` con la función `seededScores(seed, count)` para los leaderboards ficticios.
3. Crear `components/Nav.tsx` replicando `nav.jsx`: logo, links, contador de créditos, botón de auth y panel móvil con backdrop.
4. Crear `components/Library.tsx` replicando `biblioteca.jsx`: hero con animación flicker, búsqueda, chips de categoría y grid de tarjetas con efecto tilt.
5. Crear `components/GameDetail.tsx` replicando `detalle.jsx`: portada, tags, stat-strip, botones de acción y leaderboard lateral.
6. Crear `components/GamePlayer.tsx` replicando `reproductor.jsx`: HUD, pantalla CRT con animaciones CSS (enemigos + nave), overlay de pausa y modal de fin de juego.
7. Crear `components/Auth.tsx` replicando `auth.jsx`: tabs login/registro, campos, botones OAuth visuales y acceso como invitado.
8. Crear `components/HallOfFame.tsx` replicando `salon.jsx`: podio top-3, tabs por juego y tabla completa de scores.
9. Integrar todos los componentes en `app/page.tsx` con el estado `route` que controla qué pantalla se renderiza y la función `navigate`.
10. Trasladar los estilos de `references/templates/styles.css` a `app/globals.css` respetando los tokens CSS existentes.

---

## Criterios de aceptación

- [ ] La ruta `/` carga la pantalla Biblioteca con hero, buscador, chips y grid de tarjetas
- [ ] Filtrar por categoría o escribir en el buscador actualiza el grid en tiempo real
- [ ] Hacer clic en una tarjeta navega a la pantalla Detalle del juego correspondiente
- [ ] La pantalla Detalle muestra portada, tags, stat-strip, leaderboard y botones funcionales
- [ ] El botón "JUGAR AHORA" navega a la pantalla Reproductor
- [ ] La pantalla Reproductor muestra el HUD, la pantalla CRT con animaciones CSS y los controles (pausa, fin, salir)
- [ ] El overlay de pausa aparece al pulsar "PAUSA" y desaparece al pulsar "REANUDAR"
- [ ] El modal de fin de juego aparece al pulsar "FIN" y permite reiniciar o volver a la Biblioteca
- [ ] La pantalla Auth muestra los tabs Login/Registro, alterna los campos correctamente y cualquier credencial es aceptada
- [ ] Los botones OAuth (Google, GitHub) son visibles pero no realizan ninguna acción real
- [ ] "JUGAR COMO INVITADO" inicia sesión sin credenciales
- [ ] La pantalla Salón de la Fama muestra el podio top-3 y la tabla completa; los tabs cambian de juego
- [ ] El Nav muestra el estado del usuario (nombre si ha iniciado sesión, botón de login si no)
- [ ] El panel móvil del Nav se abre y cierra correctamente
- [ ] Toda la navegación entre pantallas funciona sin recargar la página
- [ ] Los estilos respetan los tokens CSS del tema (colores neón, tipografías retro, fondo oscuro)

---

## Decisiones tomadas y descartadas

| Decisión | Elegida | Descartada | Motivo |
|---|---|---|---|
| Estrategia de navegación | Estado interno en `page.tsx` con tipo `Route` | App Router con rutas propias por pantalla | Mantiene la misma lógica del template original y evita complejidad innecesaria en esta etapa |
| Autenticación | Visual únicamente, cualquier credencial aceptada | NextAuth / Supabase / OAuth real | Fuera del scope actual; se implementará en una spec posterior |
| Datos de juegos | Array estático en `lib/data.ts` | API route / base de datos | Suficiente para la fase visual; se puede reemplazar sin cambiar los componentes |
| Lógica del reproductor | Pantalla CRT visual con animaciones CSS | Juego real interactivo | El scope es únicamente la capa visual; los juegos son specs independientes |
| Scores del leaderboard | Generados con `seededScores` (ficticios deterministas) | Scores reales persistidos | No hay backend en este scope |
