import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/db';
import { distinctEngines } from '../../../lib/compatibility';

export const GET: APIRoute = ({ request }) => {
	try {
		const url = new URL(request.url);
		const make = url.searchParams.get('make') ?? '';
		const model = url.searchParams.get('model') ?? '';
		const version = url.searchParams.get('version') ?? '';
		if (! make || ! model || version === '') {
			return new Response(JSON.stringify({ error: 'Missing make, model, or version' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' },
			});
		}

		const db = getDb();
		const engines = distinctEngines(db, make, model, version);

		return new Response(JSON.stringify({ engines }), {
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
