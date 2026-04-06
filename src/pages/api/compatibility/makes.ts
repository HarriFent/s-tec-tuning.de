import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/db';
import { distinctManufacturers } from '../../../lib/compatibility';

export const GET: APIRoute = () => {
	try {
		const db = getDb();
		const makes = distinctManufacturers(db);

		return new Response(JSON.stringify({ makes }), {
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
