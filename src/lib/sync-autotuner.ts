import { chromium, type Browser } from 'playwright';
import type { Database } from 'better-sqlite3';
import { mapAutotunerItem, replaceAllCompatibilityItems, type CompatibilityRow } from './compatibility';

const BASE =
	'https://www.autotuner.com/a/app/compatibility/search/page';

type AutotunerSearchResponse = {
	data: Array<{
		manufacturer: string;
		model: string;
		version?: string;
		from: string;
		engine: string;
		power: string;
		torque: string;
		fuel: string;
		ecuManufacturer: string;
		ecu: string;
		mcu: string;
		methods: string[];
	}>;
};

/**
 * Fetches all Autotuner AT-One compatibility rows and replaces local DB contents.
 * Uses Playwright because the upstream endpoint may be protected by Cloudflare (see scrape.js).
 */
export async function syncAutotunerCompatibility(db: Database): Promise<{ rowCount: number }> {
	let browser: Browser | null = null;

	try {
		browser = await chromium.launch({ headless: true });
		const context = await browser.newContext();
		const page = await context.newPage();

		await page.goto('https://www.autotuner.com/de/pages/one-compatibility', {
			waitUntil: 'domcontentloaded',
			timeout: 120_000,
		});

		await page.waitForTimeout(15_000);

		const rows: CompatibilityRow[] = [];
		const maxPages = 200;

		for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
			const url = `${BASE}/${pageNum}?search=&type=&ecuType=&atOne=true`;

			let attempt = 0;
			let json: AutotunerSearchResponse | null = null;

			while (attempt < 5 && ! json) {
				attempt++;
				const response = await page.goto(url, { timeout: 120_000 });
				const text = await response?.text();
				if (! text) {
					await page.waitForTimeout(5000);
					continue;
				}

				if (text.startsWith('<!DOCTYPE') || text.startsWith('<!doctype')) {
					await page.waitForTimeout(10_000);
					continue;
				}

				try {
					json = JSON.parse(text) as AutotunerSearchResponse;
				} catch {
					await page.waitForTimeout(5000);
				}
			}

			if (! json) {
				throw new Error(`Failed to fetch JSON for page ${pageNum} after retries`);
			}

			if (! json.data?.length) {
				break;
			}

			for (const item of json.data) {
				rows.push(mapAutotunerItem(item));
			}

			await page.waitForTimeout(1500);
		}

		const rowCount = replaceAllCompatibilityItems(db, rows);

		return { rowCount };
	} finally {
		if (browser) {
			await browser.close();
		}
	}
}
