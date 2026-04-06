import { defineMiddleware } from 'astro:middleware';
import { getDevSiteOverride, resolveSiteFromHost } from './lib/config';

export const onRequest = defineMiddleware((context, next) => {
	const host = context.request.headers.get('host');
	const hostname = host?.split(':')[0]?.toLowerCase() ?? '';
	let site = resolveSiteFromHost(host);

	if (! site) {
		if (hostname === 'localhost' || hostname === '127.0.0.1') {
			site = getDevSiteOverride() ?? 'chiptuning';
		} else {
			return new Response('Unknown host — configure MARKETING_DOMAIN_MAIN / MARKETING_DOMAIN_CHIPTUNING', {
				status: 404,
			});
		}
	}

	context.locals.site = site;

	return next();
});
