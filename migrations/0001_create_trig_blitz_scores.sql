CREATE TABLE IF NOT EXISTS trig_blitz_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_name TEXT NOT NULL,
  mode_minutes INTEGER NOT NULL CHECK (mode_minutes IN (15, 30, 45)),
  score INTEGER NOT NULL CHECK (score >= 0),
  correct_answers INTEGER NOT NULL CHECK (correct_answers >= 0),
  best_level INTEGER NOT NULL CHECK (best_level BETWEEN 1 AND 4),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_trig_blitz_scores_mode_score
ON trig_blitz_scores (mode_minutes, score DESC, correct_answers DESC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_trig_blitz_scores_score
ON trig_blitz_scores (score DESC, correct_answers DESC, created_at ASC);
