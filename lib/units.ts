const KIB = 1024;
const MIB = KIB * KIB;
const GIB = MIB * KIB;
const TIB = GIB * KIB;

const UNITS = [
	{ suffix: "TiB", scale: TIB },
	{ suffix: "GiB", scale: GIB },
	{ suffix: "MiB", scale: MIB },
	{ suffix: "KiB", scale: KIB },
];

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

export function formatBytes(bytes: number, decimals = 1): string {
	for (const u of UNITS) {
		if (bytes >= u.scale) {
			return `${(bytes / u.scale).toFixed(decimals)} ${u.suffix}`;
		}
	}
	return `${bytes.toFixed(decimals)} B`;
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
