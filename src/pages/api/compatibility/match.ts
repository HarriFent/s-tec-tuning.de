import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/db';
import { findExactMatch } from '../../../lib/compatibility';

export const GET: APIRoute = ({ request }) => {
	try {
		const url = new URL(request.url);
		const manufacturer = url.searchParams.get('manufacturer') ?? '';
		const model = url.searchParams.get('model') ?? '';
		const version = url.searchParams.get('version') ?? '';
		const engine = url.searchParams.get('engine') ?? '';
		const ecu = url.searchParams.get('ecu') ?? '';

		if (! manufacturer || ! model || ! engine || ! ecu) {
			return new Response(JSON.stringify({ error: 'Missing required fields' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' },
			});
		}

		const db = getDb();
		const row = findExactMatch(db, { manufacturer, model, version, engine, ecu });

		return new Response(JSON.stringify({ supported: row !== null, row }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' },
		});
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Unknown error';

		return new Response(JSON.stringify({ error: message }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' },
		});
	}
};
