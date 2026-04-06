import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/db';
import { distinctEcus } from '../../../lib/compatibility';

export const GET: APIRoute = ({ request }) => {
	try {
		const url = new URL(request.url);
		const make = url.searchParams.get('make') ?? '';
		const model = url.searchParams.get('model') ?? '';
		const version = url.searchParams.get('version') ?? '';
		const engine = url.searchParams.get('engine') ?? '';
		if (! make || ! model || version === '' || ! engine) {
			return new Response(JSON.stringify({ error: 'Missing make, model, version, or engine' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' },
			});
		}

		const db = getDb();
		const ecus = distinctEcus(db, make, model, version, engine);

		return new Response(JSON.stringify({ ecus }), {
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
