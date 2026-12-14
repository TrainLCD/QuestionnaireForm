CREATE TABLE feedback (
  id TEXT PRIMARY KEY NOT NULL,
  description TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX feedback_received_at ON feedback(received_at);
