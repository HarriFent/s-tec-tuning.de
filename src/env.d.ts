/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

type MarketingSiteVariant = 'main' | 'chiptuning';

declare namespace App {
	interface Locals {
		site: MarketingSiteVariant;
	}
}
