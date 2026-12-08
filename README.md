# Alicafé: Tenaga Lagenda 3D (Neo-Malaysia Edition)

Mobile-first, zero-download **3D futuristic-heritage endless runner & action web game** starring **Datuk Remy Ishak** for Power Root Marketing Sdn Bhd (**Alicafé**).

## Tech Stack
- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS v4 + Zustand
- **3D Engine:** Three.js + React Three Fiber (`@react-three/fiber`) + Drei (`@react-three/drei`)
- **Audio:** Procedural Web Audio API (SFX + `"PSSSHHH!!"` Can Crack + Dynamic Synth-Gamelan)
- **PWA:** `vite-plugin-pwa` (Add to Home Screen ready)
- **Backend Ready:** LocalStorage persistence layer cleanly abstracted in `src/services/backendService.ts` + production PostgreSQL schema in `supabase/migrations/001_initial_schema.sql`.

## Official Alicafé 3D Packshots (`public/assets/packshots/`)
- `alicafe-sachet.png` — 3D curved/pillowed spinning foil-pouch currency with amber rim glow & magnetic pull trail.
- `alicafe-pack-18s.png` — 3D stand-up pouch pickup surrounded by rotating golden holographic shield rings (Restores full Hearts + 360° Sachet Magnet).
- `alicafe-can-250ml.png` — 3D brushed-aluminum cylinder can with pull-tab lid & golden lightning arcs (triggers **10s Legend Mode** with slow-mo crack + 2x score, and powers the giant **Tin Gergasi** Kuasa Lagenda ultimate).
- `alicafe-logo.png` — Featured on Title Screen, in-game HUD, Store header, and downloadable 3D Legend Card.
- `remy-kv.png` *(Optional)* — Automatically detected via Vite `import.meta.glob` when placed in `public/assets/packshots/remy-kv.png` (gracefully falls back with zero console errors when absent).

## Controls
- **Mobile:** Swipe Left/Right (lanes), Swipe Up (jump), Swipe Down (duck/slide), Tap Right / `TUMBUK` button (punch), Tap `KUASA` bar when 100% full (Ultimate), plus optional ergonomic thumb buttons.
- **Desktop:** `A/D` or `←/→` (lanes), `Space` / `W` / `↑` (jump), `S` / `↓` (duck), `J` (punch), `S+J` (low punch), `K` (Kuasa Ultimate), `P` (pause), `ESC` (skip tutorial / close modal).

## Running Locally
```bash
npm install
npm run dev
```
