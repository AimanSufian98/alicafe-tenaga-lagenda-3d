-- Alicafé: Tenaga Lagenda 3D (Neo-Malaysia Edition)
-- Production Supabase / PostgreSQL Schema (Ready for Phase 2 swap-in)

-- 1. Players & Profile (Age-Gated 18+, Anonymous Device ID + Optional Opt-In)
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_fingerprint TEXT UNIQUE NOT NULL,
  display_name VARCHAR(20) NOT NULL,
  state_code VARCHAR(10) NOT NULL,
  is_age_verified BOOLEAN NOT NULL DEFAULT FALSE,
  phone_number TEXT,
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
CREATE TABLE IF NOT EXISTS game_runs (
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
CREATE TABLE IF NOT EXISTS store_items (
  id VARCHAR(50) PRIMARY KEY,
  category VARCHAR(20) NOT NULL,
  name VARCHAR(80) NOT NULL,
  price_sachets INT NOT NULL,
  is_consumable BOOLEAN DEFAULT FALSE,
  max_stack INT DEFAULT 1,
  metadata JSONB DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS player_inventory (
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  item_id VARCHAR(50) REFERENCES store_items(id),
  quantity INT NOT NULL DEFAULT 1,
  unlocked_via VARCHAR(20) DEFAULT 'STORE',
  acquired_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (player_id, item_id)
);

-- 4. Buy & Snap Receipt Redemption (360 Retail Loop)
CREATE TABLE IF NOT EXISTS receipt_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  receipt_hash TEXT UNIQUE,
  retailer_name TEXT,
  alicafe_sku_count INT DEFAULT 0,
  status VARCHAR(20) DEFAULT 'PENDING',
  reward_sachets INT DEFAULT 0,
  voucher_code_issued TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  verified_at TIMESTAMPTZ
);

-- 5. E-Voucher Pool (Shopee / Lazada)
CREATE TABLE IF NOT EXISTS voucher_pool (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(20) NOT NULL,
  voucher_code TEXT UNIQUE NOT NULL,
  value_rm NUMERIC(6,2) NOT NULL,
  is_claimed BOOLEAN DEFAULT FALSE,
  claimed_by UUID REFERENCES players(id),
  claimed_at TIMESTAMPTZ
);

-- 6. Funnel Analytics Events
CREATE TABLE IF NOT EXISTS analytics_events (
  id BIGSERIAL PRIMARY KEY,
  player_id UUID REFERENCES players(id),
  event_name VARCHAR(50) NOT NULL,
  store_pilot_code VARCHAR(30),
  properties JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
