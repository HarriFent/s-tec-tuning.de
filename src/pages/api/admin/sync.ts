import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/db';
import { isAuthorizedSyncRequest } from '../../../lib/auth-admin';
import { syncAutotunerCompatibility } from '../../../lib/sync-autotuner';

export const POST: APIRoute = async ({ request }) => {
	if (! isAuthorizedSyncRequest(request)) {
		return new Response(JSON.stringify({ error: 'Unauthorized' }), {
			status: 401,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const db = getDb();
	const startedAt = new Date().toISOString();
	const insert = db.prepare(
		`INSERT INTO compatibility_sync_runs (started_at, status) VALUES (?, 'running')`,
	);
	const info = insert.run(startedAt);
	const runId = Number(info.lastInsertRowid);

	try {
		const { rowCount } = await syncAutotunerCompatibility(db);
		const finishedAt = new Date().toISOString();
		db.prepare(
			`UPDATE compatibility_sync_runs SET finished_at = ?, row_count = ?, status = 'ok', error_message = NULL WHERE id = ?`,
		).run(finishedAt, rowCount, runId);

		return new Response(JSON.stringify({ ok: true, rowCount, runId }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' },
		});
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		const finishedAt = new Date().toISOString();
		db.prepare(
			`UPDATE compatibility_sync_runs SET finished_at = ?, status = 'error', error_message = ? WHERE id = ?`,
		).run(finishedAt, message, runId);

		return new Response(JSON.stringify({ ok: false, error: message, runId }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' },
		});
	}
};
