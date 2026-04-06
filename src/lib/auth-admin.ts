import { getAdminToken } from './config';

export function isAuthorizedSyncRequest(request: Request): boolean {
	const expected = getAdminToken();
	if (! expected) {
		return false;
	}

	const auth = request.headers.get('authorization');
	if (auth === `Bearer ${expected}`) {
		return true;
	}

	const header = request.headers.get('x-admin-token');
	if (header === expected) {
		return true;
	}

	const url = new URL(request.url);
	if (request.method === 'GET' && url.searchParams.get('token') === expected) {
		return true;
	}

	return false;
}
