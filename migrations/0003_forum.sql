-- Teacher forum: grown-ups share what works in the classroom and what FocusForge should do.
-- Posts never show names or emails, only the poster's role (teacher, parent, other).
CREATE TABLE IF NOT EXISTS forum_posts (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  area TEXT NOT NULL,
  subject TEXT NOT NULL CHECK (subject IN ('reading', 'math', 'both')),
  kind TEXT NOT NULL CHECK (kind IN ('idea', 'tool', 'tip', 'question')),
  grade_band TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('live', 'pending', 'hidden')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS forum_posts_status ON forum_posts(status, created_at);
CREATE INDEX IF NOT EXISTS forum_posts_user ON forum_posts(user_id);

CREATE TABLE IF NOT EXISTS forum_replies (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('live', 'pending', 'hidden')),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS forum_replies_post ON forum_replies(post_id, created_at);

-- "Helpful" votes on posts.
CREATE TABLE IF NOT EXISTS forum_votes (
  post_id TEXT NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, user_id)
);

-- Reports from grown-ups. A post or reply with 3 reports is hidden until the admin looks.
CREATE TABLE IF NOT EXISTS forum_reports (
  target_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (target_id, user_id)
);
