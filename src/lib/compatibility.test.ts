import { describe, expect, it } from 'vitest';
import { mapAutotunerItem, vehicleKey } from './compatibility';

describe('mapAutotunerItem', () => {
	it('maps API fields to row shape', () => {
		const row = mapAutotunerItem({
			manufacturer: 'Audi',
			model: 'A4',
			version: 'B8',
			from: '2008',
			engine: '2.0 TFSI',
			power: '180',
			torque: '320',
			fuel: 'Benzin',
			ecuManufacturer: 'Bosch',
			ecu: 'MED17.1',
			mcu: 'TC1767',
			methods: ['OBD', 'Bench'],
		});

		expect(row.manufacturer).toBe('Audi');
		expect(row.methods).toBe('OBD,Bench');
		expect(row.year_from).toBe('2008');
	});
});

describe('vehicleKey', () => {
	it('is stable for same normalized content', () => {
		const a = mapAutotunerItem({
			manufacturer: 'Audi',
			model: 'A4',
			from: '2008',
			engine: '2.0',
			power: '180',
			torque: '320',
			fuel: 'Benzin',
			ecuManufacturer: 'Bosch',
			ecu: 'MED17',
			mcu: 'X',
			methods: ['OBD'],
		});
		const b = { ...a };
		expect(vehicleKey(a)).toBe(vehicleKey(b));
	});
});
