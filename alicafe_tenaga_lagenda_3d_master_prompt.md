# MASTER PROMPT: Alicafé — *Tenaga Lagenda 3D* (Neo-Malaysia Edition)

> **Usage:** Paste this entire document into your AI coding agent, LLM workflow, or Make/Integromat AI module to scaffold the **3D WebGL game + full production backend** for *Alicafé: Tenaga Lagenda 3D*. It achieves 100% feature parity with the 2D proposal deck while upgrading the visual identity, storyline, viral "WOW" mechanics, and anti-cheat backend architecture.

## 1. SYSTEM ROLE & MISSION

You are a **Principal 3D Web Game Architect & Full-Stack Backend Engineer**. Your mission is to design and build **Alicafé: Tenaga Lagenda 3D**, a zero-download, mobile-first **3D futuristic-heritage endless runner & action game** starring **Datuk Remy Ishak** for **Power Root Marketing Sdn Bhd (Alicafé)**.

* **Target Audience:** Malaysian young adults aged **18–35** (mandatory 18+ age gate on first launch).

* **Platform:** Mobile & Desktop Web Browser (PWA with "Add to Home Screen", 60 FPS on mid-range/budget Android phones, zero app-store download).

* **Visual Direction ("Neo-Malaysia Cyber-Heritage"):** Stylized 3D cel-shaded / low-poly futuristic aesthetics inspired by *Subway Surfers* × *Hi-Fi Rush*. Traditional Malaysian landmarks reimagined with glowing amber-gold energy lines, holographic *wau bulan*, neon *pasar malam* stalls, elevated cyber-kampung boardwalks, and a futuristic KL Petronas Twin Towers hyper-rail.

* **Tone & Localization ("Rojak" BM/EN):** Punchy Malay dialogue and battle cries paired with clean English/BM UI menus.

## 2. ELEVATED STORYLINE: *THE GREAT SLUMBER (SUMPAHAN LESU 2.0)*

### The Premise

In a hyper-connected, near-future Malaysia, everyone is running on empty. Enter **Tok Lesu** — no longer just a sleepy wizard, but a glitching **Burnout Phantom** clad in holographic purple robes wielding a giant *Pillow-Staff*. He unleashes **Kabut Lesu** (a violet digital fog of fatigue and doomscrolling) across all 13 Malaysian states, locking citizens into slow-motion "zombie autopilot."

### The Call to Action

At a glowing neo-traditional *wakaf*, **Tok Wan** (guardian of Malaysia's ancestral Tongkat Ali & Ginseng energy code) hands **Datuk Remy Ishak** a chilled Alicafé can and activates the **Tenaga Lagenda Protocol**:

* **Tok Lesu:** *"Hahaha! Tidurlah semua... kerja tak habis, hidup ni penat, kan?"*

* **Tok Wan:** *"Remy, Malaysia makin layu! Minum Alicafé ni — bangkitkan Tenaga Lagenda!"*

* **Datuk Remy:** *"Mengantuk? Bukan hari ni, Tok. Masa untuk #KuasaKauKaw — BANGUN! BANGUN! BANGUN!"*

### Progression Arc

1. **Act I — Wake the Streets (4 MVP Launch Zones):**

   * **Zone 1: Neo-Kampung Pagi** (Golden sunrise over floating stilt houses, hover-kapchais, cyber-chickens, paddy fields).

   * **Zone 2: Cyber Pasar Malam** (Neon canopy stalls, holographic satay smoke, flying food-delivery drones, *makcik* & *pakcik* NPCs).

   * **Zone 3: KL Hyper-Malam** (Elevated LRT/MRT neon rails, Petronas Twin Towers & KL Tower skyline, kopitiam corner hubs).

   * **Zone 4: Pantai Timur Horizon** (Glowing *wau bulan* sky-bridges, coastal wind turbines, golden waves).

2. **Act II — Reclaim the 13 States (Full Scale):** Unlockable state chapters across all 13 Malaysian states, culminating in a 3D boss showdown against **Mega Tok Lesu** above the KL skyline.

## 3. FIVE SIGNATURE "WOW" FACTORS (TO BEAT THE 2D PIXEL CONCEPT)

1. **WOW #1 — Real-Time "Kuasa Awakening" Environment Shift:**

   * Every zone starts desaturated, foggy, and tinted purple under *Kabut Lesu*.

   * As Remy wakes sleeping citizens and collects Alicafé energy, a **golden-amber 3D shockwave** ripples outward, dynamically restoring neon lights, warm colors, upbeat synth-gamelan music layers, and cheering NPCs in real time.

2. **WOW #2 — Product-as-3D-Physics Power System:**

   * **Alicafé Sachet (3D Spinning Collectible):** Primary in-game currency with magnetic pull trails.

   * **18-Sachet Pack (Support Drop):** Restores full health (3 Hearts) + activates a 360° golden **Sachet Vortex Magnet**.

   * **250ml Alicafé Can (Legend Mode):** Triggers a 0.4s cinematic slow-mo can-crack animation, shrouding Remy in golden lightning for **10 seconds of unstoppable speed, auto-wake aura, and 2x score**.

   * **Kuasa Lagenda (Ultimate Super Move):** A giant holographic Alicafé can drops from the sky, pops open with a bass-heavy `"PSSSHHH!!"`, and unleashes a 3D radial wave that wakes every NPC on screen and deals **-35% HP** to Tok Lesu.

3. **WOW #3 — Dynamic 3D Boss Phases & Silat-Parry Combat:**

   * When the distance milestone hits, the camera shifts dynamically behind Remy as **Tok Lesu** hovers ahead, throwing glowing pillow-drones and purple yawn-waves across 3 lanes.

   * Players swipe to dodge, jump, slide, or tap to trigger **Tamparan Lagenda** (giant golden energy palm strike, `-30% HP`) and **Tin Gergasi** (`-35% HP`) with screen-shake and hit-stop juice.

4. **WOW #4 — Live "Perang Negeri" (13-State National Energy Map):**

   * Players pick their Malaysian state on onboarding. Every meter run contributes to a live national **Tenaga Meter** leaderboard, sparking organic state-vs-state bragging rights on TikTok and WhatsApp.

5. **WOW #5 — Instant 3D "Legend Card" Social Share:**

   * On Game Over (`PENAT JUGAK...`), render a sharp downloadable/shareable 3D snapshot card displaying Remy in the player's equipped outfit/hat/pet/aura, distance, score, state rank, and a 1-tap **WhatsApp / TikTok Story** challenge link.

## 4. 3D FRONTEND ARCHITECTURE (MOBILE-FIRST WEBGL)

### Recommended Stack

* **Engine:** **Three.js** + **React Three Fiber (R3F)** (or **Babylon.js** / **PlayCanvas** for lightweight mobile WebGL).

* **UI Layer:** React + Tailwind CSS (crisp responsive HUD overlaid on the 3D canvas — zero overlapping text, high-contrast typography, no missing font glyphs).

* **PWA & Distribution:** Next.js / Vite PWA (`manifest.json` + Service Worker for "Pasang Game" / Add to Home Screen).

* **Performance Budget (Malaysian Budget Android Ready):**

  * Target **60 FPS** on Snapdragon 680 / Helio G85 devices.

  * Use **InstancedMesh** for repeating road tiles, buildings, and sachets (eliminates background tiling seams!).

  * Draco-compressed `.glb` models (< 15 MB total initial bundle; lazy-load zones 2–4).

  * Adaptive DPR (`devicePixelRatio` capped at `1.5` on mobile) and toggleable shadows/screen-shake in Settings.

### Controls & Core Loop

* **Mobile Controls:** Swipe Left/Right (change lanes), Swipe Up (Jump), Swipe Down (Duck/Slide), Tap Right (Punch / Low Punch), Tap Ultimate Button (`KUASA` bar full).

* **Desktop Controls:** `A/D` or `←/→` (lanes/move), `Space` / `W` (Jump), `S` (Duck), `J` (Punch), `S+J` (Low Punch), `K` (Kuasa Ultimate), `P` (Pause), `ESC` (Skip Tutorial).

* **8-Step Interactive Tutorial (`LANGKAH 1/8`):** Contextual floating prompts anchored cleanly below the top HUD so they never overlap headers.

* **In-Game Store (4 Tabs, Full Parity):**

  * **OUTFIT (7):** Classic Blazer (Default), Denim Santai (300), Batik Santai (600), Jersi Harimau (800), Alicafé Crew (1,000), Baju Melayu Raya (1,500), Pendekar Silat Cyber (2,000).

  * **AKSESORI:** *Topi* (Songkok, Cap Alicafé, Ikat Kepala), *Peneman* 3D orbiting pets (Si Biji Kopi, Kucing Oren Cyber), *Aura* (3D particle trails: Emas, Merah, Biru).

  * **KUASA:** Tin Gergasi (Default, -35% Boss HP), Tamparan Lagenda (1,200 sachets, -30% Boss HP).

  * **POWER UP (Single-Run Consumables, Max 9 each):** Nyawa +1 (100), Perisai (80), Mula Laju (120), Magnet (60), Sachet x2 (150), Kuasa Penuh (100), Bangkit (200).

## 5. BACKEND ARCHITECTURE (PRODUCTION & ANTI-CHEAT PERSPECTIVE)

### Recommended Backend Stack

* **API & Auth:** **Supabase** (PostgreSQL + Row-Level Security + Edge Functions) or **Node.js (Fastify/Express)** on Vercel/Railway.

* **Real-Time Leaderboards:** **Upstash Redis** (Sorted Sets `ZADD` / `ZREVRANGE` for instant Global, Monthly, and 13-State rankings).

* **Automation & CRM Bridge:** **Make / Integromat Webhooks** for receipt OCR verification, Shopee/Lazada e-voucher fulfillment, and marketing opt-in sync.

* **Media Storage:** Supabase Storage / Cloudflare R2 (for uploaded receipt images & generated share cards).

### Database Schema (PostgreSQL)

```
-- 1. Players & Profile (Age-Gated 18+, Anonymous Device ID + Optional Opt-In)
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_fingerprint TEXT UNIQUE NOT NULL,
  display_name VARCHAR(20) NOT NULL,
  state_code VARCHAR(10) NOT NULL, -- e.g. 'SGR', 'KUL', 'JHR', 'PNG', 'SBH', 'SWK'
  is_age_verified BOOLEAN NOT NULL DEFAULT FALSE,
  phone_number TEXT,               -- Optional, for prize/voucher redemption
  email TEXT,
  sachet_balance INT NOT NULL DEFAULT 0,
  best_distance_m INT NOT NULL DEFAULT 0,
  best_score INT NOT NULL DEFAULT 0,
  equipped_loadout JSONB NOT NULL DEFAULT '{"outfit":"classic_blazer","hat":null,"pet":null,"aura":null,"kuasa":"tin_gergasi"}',
  marketing_opt_in BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Game Sessions (Anti-Cheat Run Verification)
CREATE TABLE game_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  session_token TEXT UNIQUE NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_sec INT,
  distance_m INT,
  score INT,
  sachets_collected INT,
  bosses_defeated INT DEFAULT 0,
  zone_reached VARCHAR(50),
  powerups_used JSONB DEFAULT '[]',
  is_valid BOOLEAN DEFAULT TRUE,
  cheat_flag_reason TEXT
);

-- 3. Store Catalog & Player Inventory
CREATE TABLE store_items (
  id VARCHAR(50) PRIMARY KEY,
  category VARCHAR(20) NOT NULL, -- 'OUTFIT', 'TOPI', 'PENEMAN', 'AURA', 'KUASA', 'POWERUP'
  name VARCHAR(80) NOT NULL,
  price_sachets INT NOT NULL,
  is_consumable BOOLEAN DEFAULT FALSE,
  max_stack INT DEFAULT 1,
  metadata JSONB DEFAULT '{}'
);

CREATE TABLE player_inventory (
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  item_id VARCHAR(50) REFERENCES store_items(id),
  quantity INT NOT NULL DEFAULT 1,
  unlocked_via VARCHAR(20) DEFAULT 'STORE', -- 'STORE', 'RECEIPT', 'PROMO_CODE'
  acquired_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (player_id, item_id)
);

-- 4. Buy & Snap Receipt Redemption (360 Retail Loop)
CREATE TABLE receipt_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  receipt_hash TEXT UNIQUE, -- Prevents duplicate receipt uploads
  retailer_name TEXT,
  alicafe_sku_count INT DEFAULT 0,
  status VARCHAR(20) DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
  reward_sachets INT DEFAULT 0,
  voucher_code_issued TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  verified_at TIMESTAMPTZ
);

-- 5. E-Voucher Pool (Shopee / Lazada)
CREATE TABLE voucher_pool (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(20) NOT NULL, -- 'SHOPEE', 'LAZADA'
  voucher_code TEXT UNIQUE NOT NULL,
  value_rm NUMERIC(6,2) NOT NULL,
  is_claimed BOOLEAN DEFAULT FALSE,
  claimed_by UUID REFERENCES players(id),
  claimed_at TIMESTAMPTZ
);

-- 6. Funnel Analytics Events (Awareness -> Engagement -> Advocacy -> Purchase)
CREATE TABLE analytics_events (
  id BIGSERIAL PRIMARY KEY,
  player_id UUID REFERENCES players(id),
  event_name VARCHAR(50) NOT NULL, -- 'session_start', 'run_complete', 'store_buy', 'whatsapp_share', 'receipt_upload', 'voucher_claim'
  store_pilot_code VARCHAR(30),    -- Tracks pilot retail store / university campus QR
  properties JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

```

### Core REST API Endpoints

| Method | Endpoint | Purpose & Anti-Cheat Logic | 
| ----- | ----- | ----- | 
| `POST` | `/api/v1/auth/session` | Registers/loads player via device fingerprint, enforces `is_age_verified: true` (18+), sets `display_name` & `state_code`. | 
| `POST` | `/api/v1/runs/start` | Consumes selected single-run power-ups, issues a short-lived HMAC-signed `session_token` with server timestamp. | 
| `POST` | `/api/v1/runs/complete` | Validates `session_token`, verifies physics plausibility (`distance_m / duration_sec <= max_possible_speed`, `sachets_collected <= max_rate`), credits `sachet_balance`, updates Redis Global & State leaderboards. | 
| `GET` | `/api/v1/leaderboard?scope=global|state|monthly` | Returns Top 10 + caller's exact rank (`#34 DARI 1,250 PEMAIN`) and 13-State *Tenaga Meter* totals. | 
| `POST` | `/api/v1/store/purchase` | Atomic DB transaction checking `sachet_balance >= price_sachets`, deducting sachets, and adding to `player_inventory`. | 
| `POST` | `/api/v1/store/equip` | Updates `players.equipped_loadout` JSONB for owned items. | 
| `POST` | `/api/v1/receipts/upload` | Uploads receipt image, checks perceptual/SHA hash for duplicates, and fires webhook to **Make / Integromat** for OCR verification. | 
| `POST` | `/api/v1/webhooks/receipt-verified` | Secured webhook called by Make/Integromat to approve receipt, award 2x sachets (for "Buy 2" promos), unlock exclusive outfits, and assign an unclaimed voucher from `voucher_pool`. | 
| `POST` | `/api/v1/analytics/track` | Batch-ingests funnel events with `store_pilot_code` (from QR UTM params) to measure Pilot vs. Control store lift. | 

## 6. MAKE / INTEGROMAT AUTOMATION BLUEPRINT (BUY & SNAP LOOP)

When pasting this concept into **Make (Integromat)**, set up the following 5-module scenario:

1. **Module 1 — Custom Webhook (Trigger):** Receives `{ submission_id, player_id, image_url, phone_number, pilot_code }` from `POST /api/v1/receipts/upload`.

2. **Module 2 — Vision AI / Gemini OCR Module:** Extracts `retailer_name`, `receipt_date`, `receipt_number`, and counts line items matching `Alicafe / Power Root / Alitea` SKUs.

3. **Module 3 — Router (Validation Rules):**

   * *Route A (Valid Receipt, >= 1 Alicafé SKU, unique receipt number):* Calculate reward (1 pack = `500 sachets` + 1 prize entry; >= 2 packs = `1,200 sachets` + 1 Shopee/Lazada e-voucher).

   * *Route B (Invalid / Blurry / Duplicate):* Mark status `REJECTED` with friendly Rojak message.

4. **Module 4 — HTTP Request (Callback to Game Backend):** `POST /api/v1/webhooks/receipt-verified` with HMAC signature to credit the player's in-game wallet and pull a voucher code from `voucher_pool`.

5. **Module 5 — WhatsApp / Email Notification & Google Sheets CRM Sync:** Sends the player their e-voucher + logs the conversion row (Pilot Store ID, SKU count, timestamp) for monthly brand reporting.

## 7. COPY-PASTE EXECUTION PROMPT (FOR AI BUILDER / CODING AGENT)

```
Act as a Principal 3D Web Game Developer & Full-Stack Engineer. Using the Master Specification above for "Alicafé: Tenaga Lagenda 3D (Neo-Malaysia Edition)", build this project in two clean phases:

PHASE 1 — 3D PLAYABLE MVP (React + Three.js / React Three Fiber + Vite):
1. Build a responsive 16:9 / full-screen mobile-first 3D endless runner with 3 lanes, stylized Neo-Malaysia cel-shaded visuals, and InstancedMesh infinite road/city generation (zero tiling seams).
2. Implement Zone 1 (Neo-Kampung Pagi) transitioning dynamically from purple "Kabut Lesu" fog to vibrant golden-amber lighting as the player wakes NPCs and triggers Alicafé power-ups.
3. Implement core controls (Mobile Swipe/Tap + PC A/D/Space/S/J/K/P), 8-step non-overlapping tutorial, 3-heart HUD, KUASA bar, Sachet currency, 18-Pack Magnet, 250ml Can Legend Mode (10s unstoppable golden aura), and Kuasa Lagenda giant can shockwave.
4. Build the 3D Boss Encounter with Tok Lesu (pillow-drone projectiles + Tamparan Lagenda / Tin Gergasi finishers).
5. Build the 4-tab Store (OUTFIT, AKSESORI, KUASA, POWER UP), Settings, Global + 13-State Leaderboard UI, and 3D Legend Card WhatsApp share screen.

PHASE 2 — PRODUCTION BACKEND & INTEGROMAT WEBHOOKS (Supabase + Edge Functions):
1. Generate the complete PostgreSQL migration script for players, game_runs, store_items, player_inventory, receipt_submissions, voucher_pool, and analytics_events.
2. Implement the REST API endpoints with HMAC session tokens, server-side anti-cheat speed/score validation, atomic store purchases, and Redis/SQL Global + 13-State leaderboards.
3. Implement the Buy & Snap receipt upload endpoint and the secured Make/Integromat webhook callback for automated OCR verification and Shopee/Lazada e-voucher distribution.

Output clean, modular, production-ready code with setup instructions and environment variable templates.

```

## 8. OFFICIAL ALICAFÉ 3D PACKSHOT MANIFEST & ANTIGRAVITY PROMPT

### Verified Brand Assets (Sourced from Google Drive)
All 4 core product packshots & logo are pre-processed as transparent, web-optimized PNGs inside `public/assets/packshots/` (included in `alicafe_antigravity_starter_pack.zip`):

| Target Path in Project | Source File in Google Drive | In-Game 3D Role |
| :--- | :--- | :--- |
| `public/assets/packshots/alicafe-sachet.png` | `PW-MY Alicafe TAG Original 30g Remove Certified Icon-Sachet(30g)(PMNNPK004015)-3D.jpg` | Spinning 3D foil-pouch currency with amber rim glow & magnetic pull trail. |
| `public/assets/packshots/alicafe-pack-18s.png` | `M.AliCafe30gx18s_3D.jpg` | 3D pouch pickup with rotating golden shield halo (Full Health + 360° Magnet). |
| `public/assets/packshots/alicafe-can-250ml.png` | `alicafe tag rtd bm new 1.png` | 3D metallic cylinder can for **Legend Mode (10s)** & giant **Kuasa Lagenda (Tin Gergasi)** ultimate drop. |
| `public/assets/packshots/alicafe-logo.png` | `Generic Alicafe logo.jpg` | Title screen lockup, HUD badge, Store header & 3D Legend Share Card. |
| `public/assets/packshots/remy-kv.png` *(Optional)* | `KV-Alicafe- no coma_Vertical.png` *(18.3 MB — download directly from Drive if desired)* | Optional hero key visual on Title Screen & Game Over Share Card. |

### Copy-Paste Prompt for Antigravity

```text
You are building "Alicafé: Tenaga Lagenda 3D (Neo-Malaysia Edition)" — a mobile-first, zero-download 3D futuristic-heritage endless runner & action web game built with React, Vite, TypeScript, Tailwind CSS, and Three.js (React Three Fiber + Drei).

REFERENCE SPEC:
Read `alicafe_tenaga_lagenda_3d_master_prompt.md` in this workspace for the full storyline (Sumpahan Lesu 2.0: Tok Lesu, Tok Wan, Datuk Remy Ishak), 5 WOW mechanics, Rojak BM/EN copy, Store catalog, and Supabase backend schema.

REAL ALICAFÉ PACKSHOTS (ALREADY IN `public/assets/packshots/`):
- `public/assets/packshots/alicafe-sachet.png`
- `public/assets/packshots/alicafe-pack-18s.png`
- `public/assets/packshots/alicafe-can-250ml.png`
- `public/assets/packshots/alicafe-logo.png`
- `public/assets/packshots/remy-kv.png` (use if present; gracefully fall back if absent)

Do NOT draw fake/placeholder cans or flat 2D stickers. Load these real transparent PNG textures with `useTexture` (`SRGBColorSpace`) and render them as premium 3D branded objects:
1. **3D Spinning Sachet (`alicafe-sachet.png`):** Double-sided beveled 3D foil-pouch mesh (`metalness: 0.35`, `roughness: 0.3`, `transparent: true`, `alphaTest: 0.1`) with warm amber rim glow and magnetic pull trail toward Remy.
2. **3D 18-Sachet Pack (`alicafe-pack-18s.png`):** 3D pouch card/mesh surrounded by a rotating holographic golden shield ring (restores 3 Hearts + triggers 360° Sachet Magnet).
3. **3D 250ml Can (`alicafe-can-250ml.png`):** Render as a high-sheen 3D hero pickup + giant holographic drop with golden lightning arcs for **Legend Mode (10s unstoppable aura + 2x score)** and **Kuasa Lagenda (Tin Gergasi)** ultimate (`"PSSSHHH!!"` radial shockwave waking all NPCs + -35% HP to Tok Lesu).
4. **Branding & UI (`alicafe-logo.png`):** Display cleanly on Title Screen, in-game HUD, Store header, and downloadable Game Over "3D Legend Card" for WhatsApp sharing.

EXECUTION PLAN (BUILD & VERIFY STEP BY STEP):
1. Scaffold Vite + React + TypeScript + Tailwind + `@react-three/fiber` + `@react-three/drei` + `zustand` + `vite-plugin-pwa`.
2. Build Zone 1 (**Neo-Kampung Pagi**) as a 3-lane 3D endless runner using `InstancedMesh` (zero tiling seams) with dynamic lighting that shifts from purple *Kabut Lesu* fog to vibrant golden-amber as Remy wakes NPCs and collects Alicafé energy.
3. Implement Mobile Swipe/Tap + Desktop (`A/D`, `Space`, `S`, `J`, `K`, `P`) controls, clean 8-step tutorial (`LANGKAH 1/8`) anchored below the HUD, and the 3D Boss Phase against Tok Lesu.
4. Implement the 18+ age gate, name + Malaysian State selector (`Perang Negeri`), 4-tab Store (`OUTFIT`, `AKSESORI`, `KUASA`, `POWER UP`), Settings, Global + 13-State Leaderboard, and 3D Legend Card WhatsApp share screen.
5. Start the dev server, open in the built-in browser at mobile (390×844) and desktop (1280×720) viewports, and verify all 4 Alicafé packshots render crisply with zero console errors, zero UI overlaps, and smooth 60 FPS performance.
```