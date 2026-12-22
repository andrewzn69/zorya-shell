import GLib from "gi://GLib";

const EASINGS = [
	"linear",
	"ease",
	"ease-in",
	"ease-out",
	"ease-in-out",
	"step-start",
	"step-end",
];

// values like cubic-bezier(0.7, 0, 0.3, 1)
const CUBIC_BEZIER =
	/^cubic-bezier\(\s*-?(?:\d*\.)?\d+(?:\s*,\s*-?(?:\d*\.)?\d+){3}\s*\)$/u;

// null means valid, text says what the value should be
export type Check = (value: unknown) => string | null;

// nested keys go by their dotted path
export type Checks = Partial<Record<string, Check>>;

export function checksUnder(path: string, checks: Checks): Checks {
	return Object.fromEntries(
		Object.entries(checks).map(([key, check]) => [`${path}.${key}`, check]),
	);
}

export function oneOf(...allowed: string[]): Check {
	return (value) => {
		if (typeof value === "string" && allowed.includes(value)) {
			return null;
		}

		return `one of ${allowed.join(", ")}`;
	};
}

export const dateFormat: Check = (value) => {
	if (
		typeof value === "string" &&
		typeof GLib.DateTime.new_now_local()?.format(value) === "string"
	) {
		return null;
	}

	return "a GLib date format like %H:%M";
};

export const positiveInt: Check = (value) => {
	if (typeof value === "number" && Number.isInteger(value) && value > 0) {
		return null;
	}

	return "a whole number above 0";
};

export const nonNegativeInt: Check = (value) => {
	if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
		return null;
	}

	return "a whole number from 0 up";
};

export const easing: Check = (value) => {
	if (
		typeof value === "string" &&
		(EASINGS.includes(value) || CUBIC_BEZIER.test(value))
	) {
		return null;
	}

	return "a css easing like ease-out or cubic-bezier(0.7, 0, 0.3, 1)";
};
