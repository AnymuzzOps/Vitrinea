CREATE TABLE admin_tokens (
 token TEXT PRIMARY KEY,
 user_id TEXT NOT NULL,
 expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX admin_tokens_expiry ON admin_tokens(expires_at);
