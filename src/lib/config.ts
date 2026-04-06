/**
 * Server-side env (set in `.env` / process environment on the VPS).
 */
export function getMarketingDomainMain(): string {
	return (import.meta.env.MARKETING_DOMAIN_MAIN ?? process.env.MARKETING_DOMAIN_MAIN ?? '').trim();
}

export function getMarketingDomainChiptuning(): string {
	return (import.meta.env.MARKETING_DOMAIN_CHIPTUNING ?? process.env.MARKETING_DOMAIN_CHIPTUNING ?? '').trim();
}

export function getPortalUrl(): string {
	return (import.meta.env.PORTAL_URL ?? process.env.PORTAL_URL ?? '').replace(/\/$/, '');
}

export function getAdminToken(): string {
	return (import.meta.env.MARKETING_ADMIN_TOKEN ?? process.env.MARKETING_ADMIN_TOKEN ?? '').trim();
}

/**
 * When developing on localhost, pick which site variant to render.
 */
export function getDevSiteOverride(): 'main' | 'chiptuning' | null {
	const v = (import.meta.env.MARKETING_DEV_SITE ?? process.env.MARKETING_DEV_SITE ?? '').trim().toLowerCase();
	if (v === 'main' || v === 'chiptuning') {
		return v;
	}

	return null;
}

export function resolveSiteFromHost(hostHeader: string | null): 'main' | 'chiptuning' | null {
	const host = (hostHeader ?? '').split(':')[0]?.toLowerCase() ?? '';
	const main = getMarketingDomainMain().toLowerCase();
	const chip = getMarketingDomainChiptuning().toLowerCase();

	if (main && host === main) {
		return 'main';
	}

	if (chip && host === chip) {
		return 'chiptuning';
	}

	if (host === 'localhost' || host === '127.0.0.1') {
		return getDevSiteOverride();
	}

	return null;
}
