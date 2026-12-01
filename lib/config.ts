import GLib from "gi://GLib";
import type { Config } from "@lib/types";
import defaultsRaw from "../defaults.json";

const defaults = defaultsRaw as unknown as Config;

function isPlainObject(x: unknown): x is Record<string, unknown> {
	return typeof x === "object" && x !== null && !Array.isArray(x);
}

function jsonType(value: unknown): string {
	if (Array.isArray(value)) {
		return "array";
	}
	return typeof value;
}

// arrays replace a default instead of merging into it
function deepMerge<T>(base: T, override: unknown, path = "config"): T {
	if (override === undefined || override === null) {
		return base;
	}

	// a key without a default has no type to check against
	if (base === undefined) {
		return override as T;
	}

	if (jsonType(base) !== jsonType(override)) {
		console.warn(
			`zorya: ${path} should be ${jsonType(base)}, not ${jsonType(override)}, using default`,
		);
		return base;
	}

	if (!(isPlainObject(base) && isPlainObject(override))) {
		return override as T;
	}

	const result: Record<string, unknown> = { ...base };
	for (const key of Object.keys(override)) {
		result[key] = deepMerge(result[key], override[key], `${path}.${key}`);
	}
	return result as T;
}

function readJson(path: string): unknown {
	const [ok, contents] = GLib.file_get_contents(path);
	if (!ok) {
		throw new Error("read failed");
	}
	return JSON.parse(new TextDecoder().decode(contents));
}

function loadConfig(): Config {
	const path = GLib.build_filenamev([
		GLib.get_user_config_dir(),
		"zorya",
		"config.json",
	]);
	if (!GLib.file_test(path, GLib.FileTest.EXISTS)) {
		return defaults;
	}
	try {
		return deepMerge(defaults, readJson(path));
	} catch (e) {
		console.error(`zorya: cannot load config at ${path}, using defaults:`, e);
		return defaults;
	}
}

export const config = loadConfig();

export function pollInterval(name: string): number {
	return config.polling[name] ?? config.polling.default;
}
