# Task 4 — Auth Views Agent

## Task
Build the 4 auth view components for Hotel PE (AuthView orchestrator + LoginView, RegisterView, TokenView).

## Files Created
- `src/components/hotel/views/auth/AuthView.tsx` — reads `useNav().authPage` and renders Login/Register/Token via AnimatePresence fade. Includes a fixed top-right "Volver al sitio" pill button for login/register (skipped on token, which has its own internal link).
- `src/components/hotel/views/auth/LoginView.tsx` — split-screen 55/45. Left: ink-950 + bg-grid + cycling unsplash slideshow (3 images, 4s, framer-motion fade), flame-600/80→ink-950 gradient overlay, top-left flame logo mark, 3 floating glass stat chips (Concierge 24/7, 3 Sucursales, Rating 4.9), centered/bottom tagline "Tu hogar lejos de casa". Right: max-w-md white card. Email + password (Mail/Lock icons, show/hide Eye toggle), Recuérdame checkbox + ¿Olvidaste tu contraseña? link, HpButton "Ingresar" (primary lg full width, LogIn icon, ~1.2s loading → goApp('dashboard')). Real-time validation (email regex, password ≥6). Divider + Google/Facebook outline social buttons (inline SVG brand icons). Footer link → goAuth('register'). Top link "Volver al inicio" → goPublic('home').
- `src/components/hotel/views/auth/RegisterView.tsx` — mirrored split-screen (form left 55%, image right 45%). Form: Nombre, Apellido, Email, Tipo Documento (Select DNI/CE/PASAPORTE), N° Documento, Teléfono, Contraseña (with 4-bar strength meter: weak/error → medium/warning → strong/success), Confirmar Contraseña (match check). 2-col responsive grid. Real-time validation. HpButton "Registrarme" → ~1.4s → goApp('dashboard'). Right image panel with "Únete a Hotel PE" tagline + 2 floating chips (Beneficios exclusivos, Datos cifrados). Footer link → goAuth('login').
- `src/components/hotel/views/auth/TokenView.tsx` — full-screen glassmorphism: `bg-gradient-to-br from-ink-950 to-ink-700` + bg-grid overlay + 3 blurred flame glow blobs. Centered glass card max-w-md rounded-2xl p-8. Header: KeyRound in flame gradient circle + title "Generador de Token de Desarrollador" + subtitle. 3-field form (Nombres, Apellidos, Email) with white-on-dark inputs. HpButton "Generar Token" (primary, Sparkles, ~1.5s loading). On success: AnimatePresence swaps form → terminal card (bg-black, window dots red/amber/green, font-mono-tok) showing `client_id: hpe_live_<32hex>` and `access_token: hpe_sk_<48hex>` in green (#4ade80). Buttons: "Copiar Token" (outline light, navigator.clipboard + sonner toast "Token copiado al portapapeles", icon Check on success) + "Generar otro" (ghost, resets state). Amber warning note. Bottom "← Volver al inicio" → goPublic('home').

## Infrastructure Used
- `useNav` from `@/lib/hotel/store` (authPage, goAuth, goApp, goPublic).
- `HpButton` from `@/components/hotel/ui` (primary/ghost/outline variants; lg size; icon + loading props).
- shadcn `Input`, `Label`, `Checkbox`, `Select` (+ Trigger/Value/Content/Item).
- `framer-motion` (AnimatePresence + motion for slideshow & view transitions).
- `sonner` toast for token copy feedback.
- `cn` from `@/lib/utils`.
- Tailwind utilities: `bg-grid`, `glass`, `animate-float`, `animate-fade-up`, `font-display`, `font-mono-tok`, ink/flame/hp color tokens.

## Validation Summary
- `bun run lint` — passes clean (0 errors).
- Dev server compiles all 4 files without errors.

## Notes for Downstream Agents
- All navigation flows through `useNav` store (no Next router). Login & Register → `goApp('dashboard')` on success. Token & register/login have links back to `goPublic('home')` and cross-links between login↔register.
- AuthView exposes a `min-h-screen` wrapper — `page.tsx` can render `<AuthView/>` directly when `view === 'auth'`.
- FloatingChip and inline Google/Facebook icons are local to the auth files; not exported.
