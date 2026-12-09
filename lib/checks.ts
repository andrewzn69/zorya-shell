import GLib from "gi://GLib";

// null means valid, text says what the value should be
export type Check = (value: unknown) => string | null;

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
