import type { DataUnit, UnitPrefix } from "@lib/types";

const KIB = 1024;
const KILO = 1000;
const BITS_PER_BYTE = 8;

const DATA_UNITS: Record<DataUnit, { symbol: string; perByte: number }> = {
	bytes: { symbol: "B", perByte: 1 },
	bits: { symbol: "bit", perByte: BITS_PER_BYTE },
};

const PREFIXES: Record<UnitPrefix, { base: number; symbols: string[] }> = {
	binary: { base: KIB, symbols: ["", "Ki", "Mi", "Gi", "Ti"] },
	decimal: { base: KILO, symbols: ["", "k", "M", "G", "T"] },
};

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;

const DURATION = /^(?<amount>\d+(?:\.\d+)?)(?<unit>ms|s|m|h)$/u;

const DURATION_UNITS: Record<string, number> = {
	ms: 1,
	s: SECOND_MS,
	m: MINUTE_MS,
	h: HOUR_MS,
};

export function formatBytes(
	bytes: number,
	decimals = 1,
	unit: DataUnit = "bytes",
	prefix: UnitPrefix = "binary",
): string {
	const { symbol, perByte } = DATA_UNITS[unit];
	const { base, symbols } = PREFIXES[prefix];
	let value = bytes * perByte;
	let power = 0;

	while (value >= base && power < symbols.length - 1) {
		value /= base;
		power += 1;
	}

	return `${value.toFixed(decimals)} ${symbols[power]}${symbol}`;
}

export function formatBytesMaxLength(
	decimals: number,
	unit: DataUnit,
	prefix: UnitPrefix,
): number {
	const { symbol } = DATA_UNITS[unit];
	const { base, symbols } = PREFIXES[prefix];
	const prefixLength = Math.max(...symbols.map((s) => s.length));

	return `${base.toFixed(decimals)} `.length + prefixLength + symbol.length;
}

export function isDuration(value: unknown): value is string {
	return typeof value === "string" && DURATION.test(value);
}

export function parseDuration(value: string): number {
	const match = DURATION.exec(value);
	if (!match?.groups) {
		throw new Error(`zorya: ${value} is not a duration`);
	}
	const { amount, unit } = match.groups;
	return Number(amount) * DURATION_UNITS[unit];
}

export { KIB };
