import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

let dbSingleton: Database.Database | null = null;

export function getDbPath(): string {
	const fromEnv = (import.meta.env.DATABASE_PATH ?? process.env.DATABASE_PATH ?? '').trim();
	if (fromEnv) {
		return fromEnv;
	}

	return path.join(process.cwd(), 'data', 'compatibility.db');
}

export function getDb(): Database.Database {
	if (dbSingleton) {
		return dbSingleton;
	}

	const dbPath = getDbPath();
	fs.mkdirSync(path.dirname(dbPath), { recursive: true });
	dbSingleton = new Database(dbPath);
	dbSingleton.pragma('journal_mode = WAL');
	runMigrations(dbSingleton);

	return dbSingleton;
}

function runMigrations(db: Database.Database): void {
	db.exec(`
		CREATE TABLE IF NOT EXISTS compatibility_items (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			manufacturer TEXT NOT NULL,
			model TEXT NOT NULL,
			version TEXT NOT NULL DEFAULT '',
			year_from TEXT NOT NULL DEFAULT '',
			engine TEXT NOT NULL DEFAULT '',
			power TEXT NOT NULL DEFAULT '',
			torque TEXT NOT NULL DEFAULT '',
			fuel TEXT NOT NULL DEFAULT '',
			ecu_manufacturer TEXT NOT NULL DEFAULT '',
			ecu TEXT NOT NULL DEFAULT '',
			mcu TEXT NOT NULL DEFAULT '',
			methods TEXT NOT NULL DEFAULT '',
			vehicle_key TEXT NOT NULL UNIQUE
		);

		CREATE INDEX IF NOT EXISTS idx_compatibility_manufacturer ON compatibility_items (manufacturer);
		CREATE INDEX IF NOT EXISTS idx_compatibility_model ON compatibility_items (manufacturer, model);

		CREATE TABLE IF NOT EXISTS compatibility_sync_runs (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			started_at TEXT NOT NULL,
			finished_at TEXT,
			row_count INTEGER,
			status TEXT NOT NULL,
			error_message TEXT
		);
	`);
}
