CREATE TABLE feedback (
 id TEXT PRIMARY KEY,
 comment TEXT NOT NULL,
 created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX feedback_created ON feedback(created_at);
