"""
Lightweight SQLite persistence for test-run history.

Every time a test is executed from the dashboard (screenshot run, prospect
mapping check, AI call check, duplicate check) we log a row here. This is
what powers the Overview/Analytics page in the frontend - without it, all
history is lost the moment the browser tab is closed.
"""
import sqlite3
import os
import json
from datetime import datetime, timezone
from contextlib import contextmanager

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "leadshot.db")


@contextmanager
def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS test_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id   TEXT NOT NULL,
                project_name TEXT NOT NULL,
                test_type    TEXT NOT NULL,   -- run | prospect | aicall | duplicate
                status       TEXT NOT NULL,   -- pass | fail | error
                detail       TEXT,            -- short human-readable reason
                meta_json    TEXT,            -- arbitrary extra payload
                created_at   TEXT NOT NULL
            )
        """)
        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_test_runs_project
            ON test_runs (project_id)
        """)


def log_run(project_id, project_name, test_type, status, detail="", meta=None):
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO test_runs
               (project_id, project_name, test_type, status, detail, meta_json, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (
                project_id, project_name, test_type, status, detail,
                json.dumps(meta or {}),
                datetime.now(timezone.utc).isoformat(),
            ),
        )


def get_recent_runs(limit=25, project_id=None):
    with get_conn() as conn:
        if project_id:
            rows = conn.execute(
                "SELECT * FROM test_runs WHERE project_id = ? ORDER BY id DESC LIMIT ?",
                (project_id, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM test_runs ORDER BY id DESC LIMIT ?", (limit,)
            ).fetchall()
        return [dict(r) for r in rows]


def get_summary(project_ids):
    """Returns overall + per-project pass/fail counts and last-run timestamps."""
    with get_conn() as conn:
        overall = conn.execute("""
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'pass' THEN 1 ELSE 0 END) AS passed,
                SUM(CASE WHEN status = 'fail' THEN 1 ELSE 0 END) AS failed,
                SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) AS errored
            FROM test_runs
        """).fetchone()

        by_type = conn.execute("""
            SELECT test_type,
                   COUNT(*) AS total,
                   SUM(CASE WHEN status = 'pass' THEN 1 ELSE 0 END) AS passed,
                   SUM(CASE WHEN status = 'fail' THEN 1 ELSE 0 END) AS failed
            FROM test_runs GROUP BY test_type
        """).fetchall()

        by_project = []
        for pid in project_ids:
            row = conn.execute("""
                SELECT COUNT(*) AS total,
                       SUM(CASE WHEN status = 'pass' THEN 1 ELSE 0 END) AS passed,
                       SUM(CASE WHEN status = 'fail' THEN 1 ELSE 0 END) AS failed,
                       MAX(created_at) AS last_run
                FROM test_runs WHERE project_id = ?
            """, (pid,)).fetchone()
            by_project.append({"project_id": pid, **dict(row)})

        return {
            "overall": dict(overall),
            "by_type": [dict(r) for r in by_type],
            "by_project": by_project,
        }
