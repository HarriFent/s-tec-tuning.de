import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/db';
import { distinctVersions } from '../../../lib/compatibility';

export const GET: APIRoute = ({ request }) => {
	try {
		const url = new URL(request.url);
		const make = url.searchParams.get('make') ?? '';
		const model = url.searchParams.get('model') ?? '';
		if (! make || ! model) {
			return new Response(JSON.stringify({ error: 'Missing make or model' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' },
			});
		}

		const db = getDb();
		const versions = distinctVersions(db, make, model);

		return new Response(JSON.stringify({ versions }), {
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
