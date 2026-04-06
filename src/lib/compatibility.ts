import type { Database } from 'better-sqlite3';
import { createHash } from 'node:crypto';

export type CompatibilityRow = {
	manufacturer: string;
	model: string;
	version: string;
	year_from: string;
	engine: string;
	power: string;
	torque: string;
	fuel: string;
	ecu_manufacturer: string;
	ecu: string;
	mcu: string;
	methods: string;
};

export function vehicleKey(row: CompatibilityRow): string {
	const normalized = [
		row.manufacturer,
		row.model,
		row.version,
		row.year_from,
		row.engine,
		row.power,
		row.torque,
		row.fuel,
		row.ecu_manufacturer,
		row.ecu,
		row.mcu,
		row.methods,
	]
		.map((s) => s.trim().toLowerCase())
		.join('|');

	return createHash('sha256').update(normalized).digest('hex');
}

export function mapAutotunerItem(item: {
	manufacturer: string;
	model: string;
	version?: string;
	from: string;
	engine: string;
	power: string;
	torque: string;
	fuel: string;
	ecuManufacturer: string;
	ecu: string;
	mcu: string;
	methods: string[];
}): CompatibilityRow {
	return {
		manufacturer: String(item.manufacturer ?? ''),
		model: String(item.model ?? ''),
		version: String(item.version ?? ''),
		year_from: String(item.from ?? ''),
		engine: String(item.engine ?? ''),
		power: String(item.power ?? ''),
		torque: String(item.torque ?? ''),
		fuel: String(item.fuel ?? ''),
		ecu_manufacturer: String(item.ecuManufacturer ?? ''),
		ecu: String(item.ecu ?? ''),
		mcu: String(item.mcu ?? ''),
		methods: Array.isArray(item.methods) ? item.methods.join(',') : String(item.methods ?? ''),
	};
}

export function replaceAllCompatibilityItems(db: Database, rows: CompatibilityRow[]): number {
	const insert = db.prepare(`
		INSERT INTO compatibility_items (
			manufacturer, model, version, year_from, engine, power, torque, fuel,
			ecu_manufacturer, ecu, mcu, methods, vehicle_key
		) VALUES (
			@manufacturer, @model, @version, @year_from, @engine, @power, @torque, @fuel,
			@ecu_manufacturer, @ecu, @mcu, @methods, @vehicle_key
		)
	`);

	const run = db.transaction(() => {
		db.prepare('DELETE FROM compatibility_items').run();
		for (const row of rows) {
			const key = vehicleKey(row);
			insert.run({ ...row, vehicle_key: key });
		}
	});

	run();

	return rows.length;
}

export function countItems(db: Database): number {
	const row = db.prepare('SELECT COUNT(*) as c FROM compatibility_items').get() as { c: number };

	return row.c;
}

export function distinctManufacturers(db: Database): string[] {
	return (
		db
			.prepare(
				`SELECT DISTINCT manufacturer FROM compatibility_items ORDER BY manufacturer COLLATE NOCASE`,
			)
			.all() as { manufacturer: string }[]
	).map((r) => r.manufacturer);
}

export function distinctModels(db: Database, manufacturer: string): string[] {
	return (
		db
			.prepare(
				`SELECT DISTINCT model FROM compatibility_items WHERE manufacturer = ? ORDER BY model COLLATE NOCASE`,
			)
			.all(manufacturer) as { model: string }[]
	).map((r) => r.model);
}

export function distinctVersions(db: Database, manufacturer: string, model: string): string[] {
	return (
		db
			.prepare(
				`SELECT DISTINCT version FROM compatibility_items WHERE manufacturer = ? AND model = ? ORDER BY version COLLATE NOCASE`,
			)
			.all(manufacturer, model) as { version: string }[]
	).map((r) => r.version);
}

export function distinctEngines(db: Database, manufacturer: string, model: string, version: string): string[] {
	return (
		db
			.prepare(
				`SELECT DISTINCT engine FROM compatibility_items WHERE manufacturer = ? AND model = ? AND version = ? ORDER BY engine COLLATE NOCASE`,
			)
			.all(manufacturer, model, version) as { engine: string }[]
	).map((r) => r.engine);
}

export function distinctEcus(
	db: Database,
	manufacturer: string,
	model: string,
	version: string,
	engine: string,
): string[] {
	return (
		db
			.prepare(
				`SELECT DISTINCT ecu FROM compatibility_items WHERE manufacturer = ? AND model = ? AND version = ? AND engine = ? ORDER BY ecu COLLATE NOCASE`,
			)
			.all(manufacturer, model, version, engine) as { ecu: string }[]
	).map((r) => r.ecu);
}

export function findExactMatch(
	db: Database,
	filters: {
		manufacturer: string;
		model: string;
		version: string;
		engine: string;
		ecu: string;
	},
): CompatibilityRow | null {
	const row = db
		.prepare(
			`SELECT manufacturer, model, version, year_from, engine, power, torque, fuel,
				ecu_manufacturer, ecu, mcu, methods
			FROM compatibility_items
			WHERE manufacturer = ? AND model = ? AND version = ? AND engine = ? AND ecu = ?
			LIMIT 1`,
		)
		.get(
			filters.manufacturer,
			filters.model,
			filters.version,
			filters.engine,
			filters.ecu,
		) as CompatibilityRow | undefined;

	return row ?? null;
}
