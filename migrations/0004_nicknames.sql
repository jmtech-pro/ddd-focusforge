-- Forum nicknames: what a grown-up is called in the Teacher forum (never their real name).
ALTER TABLE users ADD COLUMN nickname TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS users_nickname ON users(nickname COLLATE NOCASE);
