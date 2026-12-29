-- CRONOCOMIC 4.0 — Initial Neon PostgreSQL Schema (Phase 2)
-- Server-authoritative only: browser never receives DATABASE_URL or accesses PostgreSQL directly.

CREATE TABLE IF NOT EXISTS schema_migrations (
  version     TEXT PRIMARY KEY,
  applied_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  firebase_uid  TEXT PRIMARY KEY CHECK (char_length(firebase_uid) BETWEEN 1 AND 128),
  nickname      TEXT NOT NULL CHECK (char_length(nickname) BETWEEN 2 AND 24),
  avatar_id     TEXT NOT NULL CHECK (avatar_id IN ('explorer','inventor','artist','scientist','chrononaut','detective')),
  games_played  INTEGER NOT NULL DEFAULT 0 CHECK (games_played >= 0),
  games_won     INTEGER NOT NULL DEFAULT 0 CHECK (games_won >= 0 AND games_won <= games_played),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matches (
  id               UUID PRIMARY KEY,
  idempotency_key  TEXT NOT NULL UNIQUE,
  room_code        CHAR(6) NOT NULL CHECK (room_code ~ '^[A-Z0-9]{6}$'),
  edition          TEXT NOT NULL CHECK (edition IN ('classic', 'manga')),
  finish_reason    TEXT NOT NULL CHECK (finish_reason IN ('NORMAL', 'TIEBREAKER', 'TIEBREAKER_DECK_EXHAUSTED')),
  player_count     SMALLINT NOT NULL CHECK (player_count BETWEEN 2 AND 6),
  rounds_played    SMALLINT NOT NULL CHECK (rounds_played >= 1 AND rounds_played <= 200),
  timeline_count   SMALLINT NOT NULL CHECK (timeline_count >= 1 AND timeline_count <= 100),
  had_tiebreaker   BOOLEAN NOT NULL DEFAULT FALSE,
  winner_nickname  TEXT NOT NULL CHECK (char_length(winner_nickname) BETWEEN 1 AND 64),
  finished_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_matches_finished_at ON matches (finished_at DESC);
CREATE INDEX IF NOT EXISTS idx_matches_room_code ON matches (room_code);

CREATE TABLE IF NOT EXISTS match_participants (
  match_id      UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  seat_index    SMALLINT NOT NULL CHECK (seat_index BETWEEN 0 AND 5),
  firebase_uid  TEXT NULL REFERENCES users(firebase_uid) ON DELETE SET NULL,
  nickname      TEXT NOT NULL CHECK (char_length(nickname) BETWEEN 1 AND 24),
  avatar_id     TEXT NOT NULL CHECK (avatar_id IN ('explorer','inventor','artist','scientist','chrononaut','detective')),
  won           BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (match_id, seat_index)
);

CREATE INDEX IF NOT EXISTS idx_match_participants_uid ON match_participants (firebase_uid, match_id);

CREATE TABLE IF NOT EXISTS active_rooms (
  room_code         CHAR(6) PRIMARY KEY CHECK (room_code ~ '^[A-Z0-9]{6}$'),
  edition           TEXT NOT NULL CHECK (edition IN ('classic', 'manga')),
  phase             TEXT NOT NULL CHECK (phase IN ('LOBBY', 'PLAYING', 'TIEBREAKER', 'FINISHED', 'EXPIRED')),
  version           INTEGER NOT NULL DEFAULT 1,
  state_json        JSONB NOT NULL,
  last_activity_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at        TIMESTAMPTZ NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_active_rooms_expires_at ON active_rooms (expires_at);
