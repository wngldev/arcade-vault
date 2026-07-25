# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev       # start dev server (Turbopack, http://localhost:3000)
npm run build     # production build (Turbopack)
npm run start     # serve production build
npm run lint      # run ESLint (flat config)
```

No test runner is configured.

## Architecture

Next.js 16 App Router project. All routes live under `app/`. The path alias `@/*` maps to the repo root.

- `app/layout.tsx` — root layout; sets Geist fonts via CSS variables
- `app/page.tsx` — home route (`/`)
- `app/globals.css` — Tailwind v4 via `@import "tailwindcss"` plus CSS custom properties for light/dark theme
- `next.config.ts` — typed config; Turbopack options go at the top level (`turbopack: {}`), not under `experimental`
- `eslint.config.mjs` — ESLint flat config using `eslint-config-next`

## Next.js 16 breaking changes

**Always read `node_modules/next/dist/docs/` before writing Next.js-specific code.** Key changes vs. prior versions:

### Async-only Request APIs
`cookies()`, `headers()`, `draftMode()`, and `params`/`searchParams` in pages/layouts are now **fully async**. Synchronous access is removed. Always `await` them:

```ts
// page.tsx
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  const query = await props.searchParams
}
```

Run `npx next typegen` to generate `PageProps`/`LayoutProps`/`RouteContext` helpers.

### `middleware` → `proxy`
Rename `middleware.ts` → `proxy.ts` and the named export `middleware` → `proxy`. The edge runtime is **not** supported in `proxy` files.

### Linting
`next lint` is removed. `next build` no longer runs linting. Use `npm run lint` (ESLint CLI) directly.

### Turbopack
Default for both `next dev` and `next build`. To force Webpack: `next build --webpack`. Turbopack config lives at the top level of `next.config.ts`:

```ts
const nextConfig: NextConfig = {
  turbopack: { /* options */ },
}
```

Sass tilde imports (`~package/...`) are not supported by Turbopack; use bare package names instead.

### Caching APIs
- `revalidateTag(tag, cacheLife)` now **requires** a second `cacheLife` argument.
- `unstable_cacheLife`/`unstable_cacheTag` → stable `cacheLife`/`cacheTag` (import from `next/cache`).
- New `updateTag` (Server Actions only) for immediate read-your-writes semantics.
- New `refresh()` from `next/cache` to refresh the client router from a Server Action.
- PPR: use `cacheComponents: true` in `next.config.ts` (replaces `experimental.ppr`).

### Parallel routes
All parallel route slots (`@slot/`) require an explicit `default.js`/`default.tsx`. Builds fail without them.

### Removed APIs
- `serverRuntimeConfig` / `publicRuntimeConfig` — use `process.env` and `NEXT_PUBLIC_` prefix instead.
- `next/legacy/image` — use `next/image`.
- `images.domains` config — use `images.remotePatterns`.
- AMP support (`next/amp`, `useAmp`, `amp` config).
- `devIndicators` options: `appIsrStatus`, `buildActivity`, `buildActivityPosition`.
- `experimental.dynamicIO` and `experimental.useCache` — use `cacheComponents: true`.
