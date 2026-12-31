CREATE TABLE submissions (
 id TEXT PRIMARY KEY,
 handle TEXT NOT NULL,
 payload TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('pending','published','rejected','superseded')),
 created_at TEXT NOT NULL,
 reviewed_at TEXT
);
--> statement-breakpoint
CREATE UNIQUE INDEX one_pending_per_handle ON submissions(handle) WHERE status='pending';
--> statement-breakpoint
CREATE INDEX submission_state ON submissions(status, created_at);
