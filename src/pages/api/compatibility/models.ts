import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/db';
import { distinctModels } from '../../../lib/compatibility';

export const GET: APIRoute = ({ request }) => {
	try {
		const url = new URL(request.url);
		const make = url.searchParams.get('make') ?? '';
		if (! make) {
			return new Response(JSON.stringify({ error: 'Missing make' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' },
			});
		}

		const db = getDb();
		const models = distinctModels(db, make);

		return new Response(JSON.stringify({ models }), {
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
