-- Grown-up feature requests and content suggestions. Only signed-in grown-ups can submit.
CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('feature', 'subject', 'course', 'content', 'other')),
  subject TEXT NOT NULL,
  grade_band TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'planned', 'building', 'done', 'declined')),
  admin_note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS requests_user ON requests(user_id);
CREATE INDEX IF NOT EXISTS requests_status ON requests(status);

-- "Me too" votes on ideas that are on the public board.
CREATE TABLE IF NOT EXISTS request_votes (
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (request_id, user_id)
);
CREATE INDEX IF NOT EXISTS request_votes_user ON request_votes(user_id);
